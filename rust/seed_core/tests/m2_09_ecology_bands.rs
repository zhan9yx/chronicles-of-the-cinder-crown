//! M2-09 wilderness ecotone bands: unit coverage, cross-language parity and
//! `315 km^2` determinism over the authored atlas chart.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::ecology_bands::{
    admit_catalog_row, catalog_class, classify_bands, classify_site, ecology_hash, ecology_unit,
    ecology_value_noise, layer_demand, plan_chunk, slope_deg_from_grade, AgrarianBand,
    AtlasEcologySource, CanopyBand, EcologyBandId, EcologyCatalogClass, EcologyCatalogRow,
    EcologyChunkPlan, EcologyContextSample, EcologyExclusion, EcologyLayer, EcologyPlacementSlot,
    EcologyQualityTier, EcologyRejection, EcologySiteSample, EcologySizeClass,
    EcologyTerrainSample, EcologyTerrainSource, GroundcoverBand, GroundingMode, LithicBand,
    SettlementKind, SyntheticEcologySource, CLIFF_SLOPE_DEG, ECOLOGY_CHUNK_M,
    ECOLOGY_LATTICE_NODES, ROAD_CORRIDOR_BUFFER_M, SYNTHETIC_PARITY_CHUNKS,
    SYNTHETIC_PARITY_DIGESTS, SYNTHETIC_PARITY_SEED,
};
use seed_core::world_gen::atlas;
use seed_core::world_gen::landforms::LandformSurface;
use seed_core::world_gen::MultiBiomeId;

const WORLD_SEED: u64 = 0x5eed_2026_1224;

fn terrain(biome: MultiBiomeId) -> EcologyTerrainSample {
    EcologyTerrainSample {
        height_m: 40.0,
        water_surface_m: 0.0,
        moisture: 0.5,
        temperature_c: 14.0,
        lithology: LandformSurface::LITHOLOGY_ALLUVIUM,
        landform_mask: 0,
        biome,
        secondary_biome: biome,
        secondary_weight: 0.0,
    }
}

fn site(biome: MultiBiomeId) -> EcologySiteSample {
    EcologySiteSample {
        x_m: 1000.0,
        z_m: -2000.0,
        terrain: terrain(biome),
        context: EcologyContextSample::remote(),
        slope_deg: 4.0,
        cliff_proximity_deg: 4.0,
    }
}

fn town_site(x_m: f64, z_m: f64, clearance: f64) -> EcologySiteSample {
    let mut s = site(MultiBiomeId::WildflowerMeadow);
    s.x_m = x_m;
    s.z_m = z_m;
    s.context.settlement_kind = SettlementKind::Town;
    s.context.settlement_x_m = 0.0;
    s.context.settlement_z_m = 0.0;
    s.context.settlement_clearance_m = clearance;
    s
}

fn every_layer_demand(site: &EcologySiteSample) -> Vec<EcologyLayer> {
    let bands = classify_bands(site, WORLD_SEED);
    EcologyLayer::ALL
        .iter()
        .copied()
        .filter(|&layer| [0.1, 0.5, 0.9].iter().any(|&roll| layer_demand(layer, &bands, site, roll).is_some()))
        .collect()
}

#[test]
fn hash_noise_and_slope_primitives_are_stable() {
    assert_eq!(ecology_hash(1, 2, 3, 4), ecology_hash(1, 2, 3, 4));
    assert_ne!(ecology_hash(1, 2, 3, 4), ecology_hash(2, 2, 3, 4));
    assert_ne!(ecology_hash(1, -2, 3, 4), ecology_hash(1, 2, 3, 4));
    let mut seen = BTreeSet::new();
    for a in -40..40 {
        let u = ecology_unit(WORLD_SEED, a, -a * 3, 9);
        assert!((0.0..1.0).contains(&u));
        seen.insert((u * 10.0) as u8);
    }
    assert_eq!(seen.len(), 10, "units cover every decile");
    for k in 0..200 {
        let x = -37.3 + k as f64 * 0.37;
        let a = ecology_value_noise(WORLD_SEED, x, 2.5, 3);
        let b = ecology_value_noise(WORLD_SEED, x + 1e-6, 2.5, 3);
        assert!((0.0..=1.0).contains(&a) && (a - b).abs() < 1e-4, "value noise is continuous");
    }
    for k in 0..400 {
        let grade = k as f64 * 0.02;
        let exact = grade.atan().to_degrees();
        assert!((slope_deg_from_grade(grade) - exact).abs() < 0.001, "atan polynomial at {grade}");
    }
    assert!((slope_deg_from_grade(34f64.to_radians().tan()) - CLIFF_SLOPE_DEG).abs() < 0.001);
}

#[test]
fn canopy_bands_follow_biome_altitude_ridge_and_water() {
    let mut forest_interior = 0;
    for k in 0..64 {
        let mut s = site(MultiBiomeId::WhisperingForest);
        s.x_m = k as f64 * 37.0;
        let bands = classify_bands(&s, WORLD_SEED);
        assert!(matches!(bands.canopy, CanopyBand::ForestInterior | CanopyBand::WoodlandEdge));
        assert_eq!(bands.groundcover, GroundcoverBand::ShadedFernShrub, "shaded margins carry ferns");
        forest_interior += usize::from(bands.canopy == CanopyBand::ForestInterior);
    }
    assert!(forest_interior > 32, "dense forest interior dominates a forest belt");

    let mut alpine = site(MultiBiomeId::AlpineSnowpeak);
    alpine.terrain.temperature_c = -9.0;
    let bands = classify_bands(&alpine, WORLD_SEED);
    assert_eq!(bands.canopy, CanopyBand::Open, "no trees above the treeline");
    assert_eq!(bands.groundcover, GroundcoverBand::AlpineCushion);
    assert_eq!(bands.band, EcologyBandId::Alpine);

    alpine.terrain.temperature_c = 0.5;
    assert_eq!(classify_bands(&alpine, WORLD_SEED).canopy, CanopyBand::TreelineTaper);
    alpine.slope_deg = 26.0;
    alpine.terrain.temperature_c = -1.5;
    alpine.terrain.lithology = LandformSurface::LITHOLOGY_GRANITE;
    let ridge = classify_bands(&alpine, WORLD_SEED);
    assert_eq!(ridge.lithic, LithicBand::TalusScree, "26 deg sheds scree");
    let mut crest = site(MultiBiomeId::HighlandSteppe);
    crest.terrain.landform_mask = LandformSurface::ZONE_THICK_RIM_CREST;
    assert_eq!(classify_bands(&crest, WORLD_SEED).canopy, CanopyBand::RidgeKrummholz);

    let mut river = site(MultiBiomeId::WildflowerMeadow);
    river.context.water_clearance_m = 5.0;
    river.terrain.moisture = 0.7;
    let bands = classify_bands(&river, WORLD_SEED);
    assert_eq!(bands.canopy, CanopyBand::RiparianGallery);
    assert_eq!(bands.groundcover, GroundcoverBand::RiparianReedSedge);

    let mut badland = site(MultiBiomeId::BasaltGorge);
    badland.terrain.moisture = 0.15;
    badland.terrain.lithology = LandformSurface::LITHOLOGY_BASALT;
    badland.slope_deg = 4.0;
    assert_eq!(classify_bands(&badland, WORLD_SEED).canopy, CanopyBand::Excluded);
}

#[test]
fn lithic_bands_suppress_grass_and_trees_on_rock() {
    let mut cliff = site(MultiBiomeId::WhisperingForest);
    cliff.slope_deg = 41.0;
    cliff.cliff_proximity_deg = 41.0;
    let bands = classify_bands(&cliff, WORLD_SEED);
    assert_eq!(bands.lithic, LithicBand::CliffFace);
    assert_eq!(bands.canopy, CanopyBand::Excluded);
    assert_eq!(bands.groundcover, GroundcoverBand::Bare, "zero grass on cliff faces");
    let layers = every_layer_demand(&cliff);
    assert!(!layers.contains(&EcologyLayer::Groundcover) && !layers.contains(&EcologyLayer::Canopy));
    assert!(layers.contains(&EcologyLayer::Lithic), "cliff outcrops remain");

    let mut toe = site(MultiBiomeId::WildflowerMeadow);
    toe.slope_deg = 9.0;
    toe.cliff_proximity_deg = 38.0;
    let bands = classify_bands(&toe, WORLD_SEED);
    assert_eq!(bands.lithic, LithicBand::TalusScree, "talus fans below cliffs");
    assert_eq!(bands.groundcover, GroundcoverBand::CliffToeMossScree);
    assert_eq!(bands.canopy, CanopyBand::Excluded);

    let mut basalt = site(MultiBiomeId::BasaltGorge);
    basalt.terrain.lithology = LandformSurface::LITHOLOGY_BASALT;
    basalt.terrain.moisture = 0.4;
    basalt.slope_deg = 15.0;
    assert_eq!(classify_bands(&basalt, WORLD_SEED).lithic, LithicBand::BasaltLedge);

    let mut sinter = site(MultiBiomeId::BasaltGorge);
    sinter.terrain.landform_mask = LandformSurface::ZONE_ACTIVE_THERMAL_OR_RAY;
    let bands = classify_bands(&sinter, WORLD_SEED);
    assert_eq!(bands.lithic, LithicBand::GeothermalSinter);
    assert_eq!(bands.groundcover, GroundcoverBand::Bare);

    let mut karst_found = false;
    for k in 0..400 {
        let mut karst = site(MultiBiomeId::HighlandSteppe);
        karst.terrain.lithology = LandformSurface::LITHOLOGY_LIMESTONE;
        karst.terrain.moisture = 0.3;
        karst.x_m = k as f64 * 13.0;
        karst_found |= classify_bands(&karst, WORLD_SEED).lithic == LithicBand::KarstPavement;
    }
    assert!(karst_found, "karst limestone pavements appear in patches");
}

#[test]
fn hard_exclusions_clear_paving_roads_and_water() {
    let mut plaza = site(MultiBiomeId::WildflowerMeadow);
    plaza.context.paved = true;
    let mut road = site(MultiBiomeId::WhisperingForest);
    road.context.road_clearance_m = ROAD_CORRIDOR_BUFFER_M - 0.1;
    let mut pond = site(MultiBiomeId::MarshFen);
    pond.terrain.height_m = 0.03;
    let mut inside = town_site(10.0, 10.0, -5.0);
    inside.slope_deg = 2.0;
    for (case, expected) in [
        (plaza, EcologyExclusion::SettlementPad),
        (road, EcologyExclusion::RoadCorridor),
        (pond, EcologyExclusion::Waterbed),
        (inside, EcologyExclusion::SettlementPad),
    ] {
        let class = classify_site(&case, WORLD_SEED);
        assert_eq!(class.primary.exclusion, expected);
        assert_eq!(class.blend.alpha, 0.0, "hard exclusions never blend");
        assert!(every_layer_demand(&case).is_empty(), "no placement on {expected:?}");
        assert!(matches!(class.primary.groundcover, GroundcoverBand::PavedClear | GroundcoverBand::Bare));
    }
    let mut verge = site(MultiBiomeId::WhisperingForest);
    verge.context.road_clearance_m = 4.0;
    let bands = classify_bands(&verge, WORLD_SEED);
    assert_eq!(bands.canopy, CanopyBand::Open, "trees keep the road verge open");
}

#[test]
fn farmland_parcels_respect_slope_roads_water_and_rotate_with_axis() {
    let mut kinds = BTreeSet::new();
    for gx in 0..90 {
        for gz in 0..90 {
            let s = town_site(20.0 + gx as f64 * 1.7, 30.0 + gz as f64 * 1.3, 20.0 + gz as f64 * 1.2);
            kinds.insert(classify_bands(&s, WORLD_SEED).agrarian);
        }
    }
    for kind in [AgrarianBand::CropRows, AgrarianBand::Hedgerow, AgrarianBand::PastureMargin] {
        assert!(kinds.contains(&kind), "missing {kind:?}");
    }
    let mut steppe = town_site(140.0, 60.0, 90.0);
    steppe.terrain.biome = MultiBiomeId::HighlandSteppe;
    let mut walls = false;
    for k in 0..200 {
        steppe.x_m = k as f64 * 0.9;
        walls |= classify_bands(&steppe, WORLD_SEED).agrarian == AgrarianBand::StoneWall;
    }
    assert!(walls, "steppe parcels are bounded by stone walls");

    let mut steep = town_site(80.0, 80.0, 60.0);
    steep.slope_deg = 13.0;
    let mut near_road = town_site(80.0, 80.0, 60.0);
    near_road.context.road_clearance_m = 3.5;
    let mut near_water = town_site(80.0, 80.0, 60.0);
    near_water.context.water_clearance_m = 5.0;
    let mut alpine = town_site(80.0, 80.0, 60.0);
    alpine.terrain.biome = MultiBiomeId::AlpineSnowpeak;
    for case in [steep, near_road, near_water, alpine] {
        let bands = classify_bands(&case, WORLD_SEED);
        assert_eq!(bands.agrarian, AgrarianBand::None);
        assert!(layer_demand(EcologyLayer::Agrarian, &bands, &case, 0.5).is_none());
    }
    // The parcel lattice turns with the surveyed axis.
    let mut a = town_site(57.0, 33.0, 60.0);
    let mut b = a;
    b.context.parcel_axis = [0.0, 1.0];
    let mut differ = 0;
    for k in 0..300 {
        a.x_m = 30.0 + k as f64 * 0.61;
        b.x_m = a.x_m;
        differ += usize::from(classify_bands(&a, WORLD_SEED).agrarian != classify_bands(&b, WORLD_SEED).agrarian);
    }
    assert!(differ > 10);
}

#[test]
fn ecotone_blend_softens_biome_altitude_and_skirt_borders() {
    let mut border = site(MultiBiomeId::WhisperingForest);
    border.terrain.secondary_biome = MultiBiomeId::HighlandSteppe;
    border.terrain.secondary_weight = 0.45;
    let mut blended = 0;
    for k in 0..200 {
        border.x_m = k as f64 * 11.0;
        let class = classify_site(&border, WORLD_SEED);
        assert!((-1.0..=1.0).contains(&class.blend.perturbation));
        if class.blend.alpha > 0.0 {
            blended += 1;
            assert_ne!(class.blend.secondary, class.blend.primary);
            assert!(class.blend.alpha < 1.0);
        }
    }
    assert!(blended > 20, "biome borders blend");

    let mut treeline = site(MultiBiomeId::AlpineSnowpeak);
    treeline.terrain.temperature_c = 0.0;
    let class = classify_site(&treeline, WORLD_SEED);
    assert!(class.blend.driver_alpha > 0.0, "altitude gradient blends");

    let skirt = town_site(5.0, 5.0, 10.0);
    let class = classify_site(&skirt, WORLD_SEED);
    assert!(class.blend.alpha > 0.0 && class.blend.secondary == EcologyBandId::PavedClear);
    assert!(class.blend.habitat_tags & seed_core::ecology_bands::HABITAT_SKIRT != 0);
    // Dithering into a paved secondary suppresses, never adds, wild growth.
    let (bands, _) = class.effective(0.0);
    assert!(EcologyLayer::ALL.iter().all(|&layer| layer_demand(layer, bands, &skirt, 0.5).is_none()));
}

fn assert_plan_invariants<S: EcologyTerrainSource>(source: &S, seed: u64, plan: &EcologyChunkPlan) {
    let [cx, cz] = plan.chunk;
    let (x0, z0) = (cx as f64 * ECOLOGY_CHUNK_M, cz as f64 * ECOLOGY_CHUNK_M);
    assert_eq!(plan.lattice.len(), ECOLOGY_LATTICE_NODES * ECOLOGY_LATTICE_NODES);
    let mut cells = BTreeSet::new();
    for slot in &plan.slots {
        assert!(cells.insert((slot.layer, slot.cell)), "one slot per lattice cell");
        let stride = slot.layer.stride_m();
        let owner = ((slot.cell[0] as f64 * stride / ECOLOGY_CHUNK_M).floor() as i64,
            (slot.cell[1] as f64 * stride / ECOLOGY_CHUNK_M).floor() as i64);
        assert_eq!(owner, (cx, cz), "half-open ownership");
        assert!(slot.x_m >= x0 - 1.3 && slot.x_m < x0 + ECOLOGY_CHUNK_M + 1.3);
        assert!(slot.z_m >= z0 - 1.3 && slot.z_m < z0 + ECOLOGY_CHUNK_M + 1.3);
        let context = source.context(seed, slot.x_m, slot.z_m);
        assert!(!context.paved && context.settlement_clearance_m >= -1e-9, "no growth on settlement pads");
        assert!(context.road_clearance_m >= ROAD_CORRIDOR_BUFFER_M - 1e-9, "road corridor clear");
        let ground = source.terrain(seed, slot.x_m, slot.z_m);
        assert!(ground.height_m >= ground.water_surface_m, "no growth in waterbeds");
        assert!(slot.y_m <= slot.ground_m - slot.embed_m + 1e-9, "base sinks below the center");
        assert!(slot.y_m <= slot.support_min_m && slot.embed_m > 0.0, "never floats");
        assert!((slot.ground_m - ground.height_m).abs() < 1e-9, "snapped to authoritative height");
        assert!(slot.slope_deg >= slot.slope_range_deg[0] && slot.slope_deg <= slot.slope_range_deg[1]);
        match slot.layer {
            EcologyLayer::Groundcover | EcologyLayer::Canopy | EcologyLayer::Understory => {
                assert!(slot.slope_deg < CLIFF_SLOPE_DEG, "zero vegetation on cliff faces");
                assert!(!matches!(slot.band, EcologyBandId::PavedClear | EcologyBandId::CliffFace | EcologyBandId::Waterbed));
            }
            EcologyLayer::Agrarian => {
                assert!(slot.slope_deg <= 12.0 && context.road_clearance_m >= 4.0 - 1.3);
                assert!(slot.yaw_quadrant >= 0);
            }
            EcologyLayer::Lithic | EcologyLayer::LocalDetail => {
                assert_eq!(slot.grounding_mode, GroundingMode::EmbeddedRock);
                assert!(!slot.detail_family.is_empty());
            }
        }
        assert!((0.86..=1.14).contains(&slot.scale_jitter));
    }
}

#[test]
fn synthetic_plans_cover_every_layer_and_match_the_gdscript_parity_digests() {
    let source = SyntheticEcologySource;
    let mut digests = Vec::new();
    for (cx, cz) in SYNTHETIC_PARITY_CHUNKS {
        let plan = plan_chunk(&source, SYNTHETIC_PARITY_SEED, cx, cz);
        assert_plan_invariants(&source, SYNTHETIC_PARITY_SEED, &plan);
        assert_eq!(plan.digest(), plan_chunk(&source, SYNTHETIC_PARITY_SEED, cx, cz).digest());
        digests.push(plan.digest());
    }
    println!("synthetic parity digests: {digests:?}");
    for (digest, expected) in digests.iter().zip(SYNTHETIC_PARITY_DIGESTS) {
        assert_eq!(digest, expected, "GDScript mirror reference");
    }

    let mut layers = [0usize; 6];
    let mut canopy = BTreeSet::new();
    let mut ground = BTreeSet::new();
    let mut lithic = BTreeSet::new();
    let mut agrarian = BTreeSet::new();
    let mut habitats = BTreeSet::new();
    let mut chunks = Vec::new();
    // A synthetic town, its farmland ring and the wild hills between towns.
    let (tx, tz) = (0..40)
        .flat_map(|cz| (0..40).map(move |cx| (cx, cz)))
        .find(|&(cx, cz)| {
            let context = source.context(SYNTHETIC_PARITY_SEED, cx as f64 * 1536.0 + 768.0, cz as f64 * 1536.0 + 768.0);
            context.settlement_clearance_m < 400.0
        })
        .map(|(cx, cz)| {
            let c = source.context(SYNTHETIC_PARITY_SEED, cx as f64 * 1536.0 + 768.0, cz as f64 * 1536.0 + 768.0);
            ((c.settlement_x_m / ECOLOGY_CHUNK_M).floor() as i64, (c.settlement_z_m / ECOLOGY_CHUNK_M).floor() as i64)
        })
        .expect("synthetic town");
    for dz in -5..=5 {
        for dx in -5..=5 {
            chunks.push((tx + dx * 2, tz + dz * 2));
        }
    }
    for k in 0..60 {
        chunks.push((k * 13 - 300, k * 7 - 200));
    }
    for (cx, cz) in chunks {
        let plan = plan_chunk(&source, SYNTHETIC_PARITY_SEED, cx, cz);
        assert_plan_invariants(&source, SYNTHETIC_PARITY_SEED, &plan);
        for (total, count) in layers.iter_mut().zip(plan.layer_counts()) {
            *total += count;
        }
        for slot in &plan.slots {
            habitats.insert(slot.habitat_role);
        }
        for node in &plan.lattice {
            let s = EcologySiteSample {
                x_m: node.x_m,
                z_m: node.z_m,
                terrain: source.terrain(SYNTHETIC_PARITY_SEED, node.x_m, node.z_m),
                context: source.context(SYNTHETIC_PARITY_SEED, node.x_m, node.z_m),
                slope_deg: node.slope_deg,
                cliff_proximity_deg: node.slope_deg,
            };
            let bands = classify_bands(&s, SYNTHETIC_PARITY_SEED);
            canopy.insert(bands.canopy);
            ground.insert(bands.groundcover);
            lithic.insert(bands.lithic);
            agrarian.insert(bands.agrarian);
        }
    }
    println!("synthetic layer totals {layers:?} habitats {}", habitats.len());
    assert!(layers.iter().all(|&count| count > 0), "all six layers populated: {layers:?}");
    for band in [CanopyBand::ForestInterior, CanopyBand::WoodlandEdge, CanopyBand::Excluded, CanopyBand::Open] {
        assert!(canopy.contains(&band), "canopy {band:?}");
    }
    for band in [GroundcoverBand::MeadowTussock, GroundcoverBand::ShadedFernShrub, GroundcoverBand::PavedClear] {
        assert!(ground.contains(&band), "groundcover {band:?}");
    }
    assert!(lithic.contains(&LithicBand::CliffFace) && lithic.contains(&LithicBand::TalusScree));
    assert!(agrarian.contains(&AgrarianBand::CropRows));
    assert!(habitats.len() >= 12, "rich micro-habitat roles: {habitats:?}");
}

fn chart_chunks() -> Vec<(i64, i64)> {
    let chart = atlas::atlas();
    let [min_x, min_z, max_x, max_z] = chart.bounds;
    let mut chunks = Vec::new();
    for j in 0..6 {
        for i in 0..8 {
            let x = min_x + (i as f64 + 0.5) * (max_x - min_x) / 8.0;
            let z = min_z + (j as f64 + 0.5) * (max_z - min_z) / 6.0;
            let cx = (x / ECOLOGY_CHUNK_M).floor() as i64;
            let cz = (z / ECOLOGY_CHUNK_M).floor() as i64;
            chunks.extend([(cx, cz), (cx + 1, cz), (cx, cz + 1), (cx + 1, cz + 1)]);
        }
    }
    for site in chart.sites_of_kind(atlas::SITE_KIND_TOWN) {
        let cx = ((site.x + site.radius_m + 60.0) / ECOLOGY_CHUNK_M).floor() as i64;
        let cz = (site.z / ECOLOGY_CHUNK_M).floor() as i64;
        chunks.extend([(cx, cz), (cx + 1, cz), (cx, cz + 1), (cx + 1, cz + 1)]);
    }
    chunks
}

#[test]
fn atlas_world_plans_are_order_independent_seamless_and_tier_stable() {
    let chart = atlas::atlas();
    assert!((chart.area_km2() - 315.0).abs() < 1e-9);
    let chunks = chart_chunks();
    let forward_source = AtlasEcologySource::new(None);
    let mut forward = BTreeMap::new();
    for &(cx, cz) in &chunks {
        let plan = plan_chunk(&forward_source, WORLD_SEED, cx, cz);
        assert_plan_invariants(&forward_source, WORLD_SEED, &plan);
        forward.insert((cx, cz), plan);
    }
    // Reverse traversal with a fresh source reproduces every byte.
    let reverse_source = AtlasEcologySource::default();
    for &(cx, cz) in chunks.iter().rev().step_by(3) {
        let replay = plan_chunk(&reverse_source, WORLD_SEED, cx, cz);
        assert_eq!(replay.canonical_text(), forward[&(cx, cz)].canonical_text());
        assert_eq!(replay.digest(), forward[&(cx, cz)].digest());
    }
    // Shared lattice edges agree across every adjacent pair.
    let mut seams = 0;
    for (&(cx, cz), plan) in &forward {
        if let Some(east) = forward.get(&(cx + 1, cz)) {
            assert_eq!(plan.edge_signature(1), east.edge_signature(0), "east seam at {cx},{cz}");
            seams += 1;
        }
        if let Some(south) = forward.get(&(cx, cz + 1)) {
            assert_eq!(plan.edge_signature(3), south.edge_signature(2), "south seam at {cx},{cz}");
            seams += 1;
        }
    }
    assert!(seams >= 100, "seams checked {seams}");
    // Quality tiers are presentation subsets only.
    let mut totals = [0usize; 6];
    let mut bands = BTreeSet::new();
    let mut digests = BTreeSet::new();
    for plan in forward.values() {
        let digest = plan.digest();
        let low = plan.presentation_view(EcologyQualityTier::Low).len();
        let medium = plan.presentation_view(EcologyQualityTier::Medium).len();
        let high = plan.presentation_view(EcologyQualityTier::High).len();
        assert!(low <= medium && medium <= high && high == plan.slots.len());
        assert_eq!(plan.presentation_view(EcologyQualityTier::Ultra).len(), high);
        assert_eq!(plan.digest(), digest);
        digests.insert(digest);
        for (total, count) in totals.iter_mut().zip(plan.layer_counts()) {
            *total += count;
        }
        for node in &plan.lattice {
            bands.insert(node.primary);
        }
    }
    println!("atlas layer totals {totals:?} over {} chunks, bands {bands:?}", forward.len());
    assert_eq!(digests.len(), forward.len(), "distinct world chunks hash distinctly");
    assert!(totals[EcologyLayer::Canopy.code() as usize] > 0);
    assert!(totals[EcologyLayer::Groundcover.code() as usize] > 0);
    assert!(totals[EcologyLayer::Understory.code() as usize] > 0);
    assert!(totals[EcologyLayer::Agrarian.code() as usize] > 0, "farmland rings around anchored towns");
    assert!(bands.contains(&EcologyBandId::PavedClear), "settlement and road masks present");
    assert!(bands.len() >= 6, "varied wilderness across the chart: {bands:?}");
    // Changing the world seed changes the plan.
    let (cx, cz) = chunks[0];
    assert_ne!(plan_chunk(&forward_source, WORLD_SEED + 1, cx, cz).digest(), forward[&(cx, cz)].digest());
}

fn pool_rows() -> Vec<EcologyCatalogRow> {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../godot/data/world_asset_pool_v1.json");
    let document: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(path).expect("world asset pool")).expect("pool json");
    let strings = |value: &serde_json::Value| -> Vec<String> {
        value
            .as_array()
            .map(|items| items.iter().filter_map(|v| v.as_str().map(str::to_owned)).collect())
            .unwrap_or_default()
    };
    document["entries"]
        .as_array()
        .expect("entries")
        .iter()
        .map(|row| {
            let world = &row["world"];
            let bounds = row["boundsM"].as_array().cloned().unwrap_or_default();
            let at = |k: usize| bounds.get(k).and_then(serde_json::Value::as_f64).unwrap_or(0.0);
            EcologyCatalogRow {
                asset_id: row["assetId"].as_str().unwrap_or_default().to_owned(),
                category: row["category"].as_str().unwrap_or_default().to_owned(),
                scale_semantic: row["scaleSemantic"].as_str().unwrap_or_default().to_owned(),
                world_bake_route: row["worldBakeRoute"].as_str().unwrap_or("world_glb").to_owned(),
                integration_mode: world["integration"]["mode"].as_str().unwrap_or_default().to_owned(),
                role: world["role"].as_str().unwrap_or_default().to_owned(),
                biomes: strings(&world["biomes"]),
                zones: strings(&world["zones"]),
                tags: strings(&row["tags"]),
                bounds_m: [at(0), at(1), at(2)],
                slope_max_deg: world["placement"]["slopeMaxDeg"].as_f64(),
            }
        })
        .collect()
}

fn probe_slot(layer: EcologyLayer, role: &'static str, biome: &'static str, size: EcologySizeClass, family: &'static str) -> EcologyPlacementSlot {
    EcologyPlacementSlot {
        layer,
        cell: [0, 0],
        role,
        habitat_role: "probe",
        band: EcologyBandId::OpenMeadow,
        biome: MultiBiomeId::WildflowerMeadow,
        catalog_biome: biome,
        detail_family: family,
        size_class: size,
        slope_range_deg: [0.0, 30.0],
        grounding_mode: GroundingMode::RootedUpright,
        scale_jitter: 1.0,
        yaw_seed: 0,
        yaw_quadrant: -1,
        clearance_radius_m: 1.0,
        x_m: 0.0,
        z_m: 0.0,
        ground_m: 0.0,
        y_m: -0.1,
        support_min_m: 0.0,
        embed_m: 0.1,
        slope_deg: 3.0,
        gradient: [0.0, 0.0],
        habitat_tags: 0,
        blend_alpha: 0.0,
        rank: 0,
    }
}

#[test]
fn catalog_admission_consumes_flora_and_local_details_and_forbids_dioramas() {
    let rows = pool_rows();
    assert!(rows.len() > 3000);
    let biomes = ["coastal_harbor", "emerald_forest", "steppe_grassland", "highland_alpine", "arid_desert", "volcanic_ash"];
    let families = ["coastal", "erosion", "glacial", "hydrothermal", "impact", "karst", "volcanic"];
    let mut probes = Vec::new();
    for biome in biomes {
        for size in [EcologySizeClass::Small, EcologySizeClass::Medium, EcologySizeClass::Large] {
            for (layer, role) in [
                (EcologyLayer::Canopy, "tree"),
                (EcologyLayer::Understory, "shrub"),
                (EcologyLayer::Understory, "fungus"),
                (EcologyLayer::Understory, "vegetation_cluster"),
                (EcologyLayer::Groundcover, "grass"),
                (EcologyLayer::Groundcover, "flower"),
                (EcologyLayer::Groundcover, "aquatic_plant"),
                (EcologyLayer::Agrarian, "crop"),
                (EcologyLayer::Agrarian, "field_boundary"),
            ] {
                probes.push(probe_slot(layer, role, biome, size, ""));
            }
            for family in families {
                probes.push(probe_slot(EcologyLayer::Lithic, "natural_landmark", biome, size, family));
                probes.push(probe_slot(EcologyLayer::LocalDetail, "natural_landmark", biome, size, family));
            }
        }
    }
    let mut admitted: BTreeMap<EcologyCatalogClass, BTreeSet<String>> = BTreeMap::new();
    let mut macro_rows = 0;
    for row in &rows {
        let class = catalog_class(row);
        if class == EcologyCatalogClass::MacroDiorama {
            macro_rows += 1;
            for probe in &probes {
                assert_eq!(admit_catalog_row(probe, row), Err(EcologyRejection::MacroDioramaForbidden));
            }
            continue;
        }
        if probes.iter().any(|probe| admit_catalog_row(probe, row).is_ok()) {
            admitted.entry(class).or_default().insert(row.asset_id.clone());
        }
    }
    let flora_total = rows.iter().filter(|r| r.category == "flora").count();
    let flora_surface = rows
        .iter()
        .filter(|r| r.category == "flora" && r.biomes.iter().any(|b| biomes.contains(&b.as_str())))
        .count();
    let local_details = rows.iter().filter(|r| r.asset_id.starts_with("lf_det_")).count();
    let flora = admitted.get(&EcologyCatalogClass::Flora).map_or(0, BTreeSet::len);
    let details = admitted.get(&EcologyCatalogClass::LocalDetail).map_or(0, BTreeSet::len);
    let wonders = admitted.get(&EcologyCatalogClass::BiomeWonderDetail).map_or(0, BTreeSet::len);
    let wonder_expected: BTreeSet<String> = rows
        .iter()
        .filter(|r| {
            catalog_class(r) == EcologyCatalogClass::BiomeWonderDetail
                && ["natural_landmark", "vegetation_cluster", "field_boundary"].contains(&r.role.as_str())
                && r.biomes.iter().any(|b| biomes.contains(&b.as_str()) || b == "universal")
        })
        .map(|r| r.asset_id.clone())
        .collect();
    let wonder_admitted = admitted.get(&EcologyCatalogClass::BiomeWonderDetail).cloned().unwrap_or_default();
    println!("wonders not admitted: {:?}", wonder_expected.difference(&wonder_admitted).collect::<Vec<_>>());
    let stamps = rows.iter().filter(|r| r.category == "biome_wonder" && r.integration_mode == "terrain_stamp").count();
    println!(
        "catalog consumption flora {flora}/{flora_total} (surface {flora_surface}) local_detail {details}/{local_details} biome_wonder {wonders} (stamp-routed {stamps}) macro_rejected {macro_rows}"
    );
    assert_eq!(flora_total, 161);
    assert_eq!(flora_surface, 158);
    assert_eq!(local_details, 42);
    assert_eq!(flora, flora_surface, "every surface-biome flora entry has an ecology slot");
    assert_eq!(details, 42, "all landform local details are consumable");
    assert_eq!(wonder_admitted, wonder_expected, "natural landmark and vegetation-cluster wonders are consumed");
    assert!(wonders >= 25);
    assert_eq!(macro_rows, 90, "every landform prototype is generator-only");
    assert!(admitted.get(&EcologyCatalogClass::Other).is_none());

    let mut forged = rows.iter().find(|r| r.category == "flora").cloned().expect("flora row");
    forged.scale_semantic = "macro_diorama".to_owned();
    assert_eq!(admit_catalog_row(&probes[0], &forged), Err(EcologyRejection::MacroDioramaForbidden));
    forged.scale_semantic.clear();
    forged.world_bake_route = "landform_recipe".to_owned();
    assert_eq!(admit_catalog_row(&probes[0], &forged), Err(EcologyRejection::MacroDioramaForbidden));
    let detail = rows.iter().find(|r| r.asset_id == "lf_det_volcanic_basalt_column_cluster").expect("detail");
    let karst_probe = probe_slot(EcologyLayer::Lithic, "natural_landmark", "volcanic_ash", EcologySizeClass::Large, "karst");
    assert_eq!(admit_catalog_row(&karst_probe, detail), Err(EcologyRejection::FamilyMismatch));
    let tree_probe = probe_slot(EcologyLayer::Canopy, "tree", "volcanic_ash", EcologySizeClass::Large, "");
    assert_eq!(admit_catalog_row(&tree_probe, detail), Err(EcologyRejection::CategoryNotConsumed));
}
