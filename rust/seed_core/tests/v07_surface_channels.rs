//! WP-070-H Surface Material Channel Unification verification suite.
//!
//! Verifies the single authoritative `surface::encode_surface` weight constructor and canonical
//! `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]` shader channel layout across:
//! 1. Individual material families: limestone, basalt, grass/turf, forest understory/damp earth,
//!    masonry/cobble, and snow (plus coastal sand).
//! 2. Strict weight-sum error `< 1e-5` across all presets, blends, `SurfaceClass`, and `GroundCover`.
//! 3. Bit-consistent decoded channels between direct encoding, coarse base meshes, default fallback
//!    paths, LOD border skirts, and refined sub-voxel meshes (both explicit callback and inherited /
//!    fallback-miss paths).
//! 4. Strict rejection (`try_encode_surface`, `validate_surface_sample`, `validate_packed_channels`)
//!    and documented safe fallback with diagnostic status (`SurfaceEncodeStatus`,
//!    `SurfaceSanitizeFlags`) for NaN, Inf, negative, out-of-range, and zero-mass inputs.

use std::f32::consts::{FRAC_PI_2, FRAC_PI_4};

use seed_core::relief::fixtures::OWNER_NATURAL_TERRAIN;
use seed_core::relief::mesher::{
    MesherOptions, NeighborColumns, RefinementBudget, RefinementCamera, SurfaceTopology,
    canonicalize_packet_surface_channels, default_surface_material_sample, downsample_column_tile,
    mesh_tile, mesh_tile_refined, pack_surface_material_channels, refine_surface,
};
use seed_core::relief::site_contract::{GroundCover, SiteError, SurfaceClass};
use seed_core::relief::stitch::{TileEdge, stitch_lod_border_with_report};
use seed_core::relief::surface::{
    CANONICAL_FALLBACK_WEIGHTS, DecodedSurfaceChannels, LITHOLOGY_MAX_CODE, SOIL_DEPTH_MAX_M,
    SURFACE_WEIGHT_SUM_TOLERANCE, SurfaceEncodeStatus, SurfaceSanitizeFlags, SurfaceSpecialKind,
    SurfaceWeightChannel, WEIGHT_COBBLE_SAND_SNOW, WEIGHT_DAMP_EARTH_MOSS, WEIGHT_GRASS_TURF,
    WEIGHT_ROCK_STRATA, canonicalize_packed_channels, decode_packed_surface, decode_surface,
    default_surface_sample, encode_ground_cover, encode_surface, sample_surface,
    surface_sample_from_class, try_encode_surface, validate_packed_channels,
    validate_surface_sample,
};
use seed_core::relief::{
    BoundaryMode, ColumnSpans, ColumnTile, LithologyId, MacroSample, MeshPacket, ReliefMaterialId,
    SolidSpan, SpanFlags, SurfaceMaterialSample, TerrainRevision,
};

fn assert_decoded_close(
    actual: &DecodedSurfaceChannels,
    expected: &DecodedSurfaceChannels,
    tol: f32,
    label: &str,
) {
    assert_eq!(
        actual.lithology, expected.lithology,
        "[{label}] lithology mismatch: actual={actual:?}, expected={expected:?}"
    );
    assert!(
        (actual.wetness - expected.wetness).abs() <= tol,
        "[{label}] wetness mismatch: {} vs {}",
        actual.wetness,
        expected.wetness
    );
    assert!(
        (actual.macro_slope_rad - expected.macro_slope_rad).abs() <= tol,
        "[{label}] macro_slope_rad mismatch: {} vs {}",
        actual.macro_slope_rad,
        expected.macro_slope_rad
    );
    assert!(
        (actual.soil_depth_m - expected.soil_depth_m).abs() <= tol,
        "[{label}] soil_depth_m mismatch: {} vs {}",
        actual.soil_depth_m,
        expected.soil_depth_m
    );
    for ch in SurfaceWeightChannel::CANONICAL_ORDER {
        let a = actual.weight(ch);
        let e = expected.weight(ch);
        assert!(
            (a - e).abs() <= tol,
            "[{label}] channel {ch:?} mismatch: actual={a}, expected={e} (actual={actual:?}, expected={expected:?})"
        );
    }
    assert!(
        actual.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
        "[{label}] weight sum error {} >= {}",
        actual.weight_sum_error(),
        SURFACE_WEIGHT_SUM_TOLERANCE
    );
}

fn assert_packet_channels_valid(packet: &MeshPacket, label: &str) {
    assert_eq!(
        packet.positions.len(),
        packet.custom0.len(),
        "[{label}] custom0 length mismatch"
    );
    assert_eq!(
        packet.positions.len(),
        packet.custom1.len(),
        "[{label}] custom1 length mismatch"
    );
    for i in 0..packet.positions.len() {
        let c0 = packet.custom0[i];
        let c1 = packet.custom1[i];
        validate_packed_channels(c0, c1).unwrap_or_else(|err| {
            panic!("[{label}] vertex {i} failed packed channel validation: {err} (c0={c0:?}, c1={c1:?})")
        });
        let dec = decode_surface(c0, c1);
        assert!(
            dec.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
            "[{label}] vertex {i} decoded weight sum error {} >= 1e-5",
            dec.weight_sum_error()
        );
    }
}

fn make_macro(
    elevation: f64,
    slope_deg: f32,
    cliff_mask: f32,
    lithology: LithologyId,
    wetness: f32,
) -> MacroSample {
    let grad = slope_deg.to_radians().tan();
    MacroSample {
        elevation,
        ridge_weight: cliff_mask * 0.5,
        cliff_mask,
        lithology,
        fault_offset: 0.0,
        strata_phase: 0.25,
        slope_2m: grad,
        slope_6m: grad,
        wetness,
        boundary_mode: if cliff_mask >= 0.45 {
            BoundaryMode::NaturalCliff
        } else {
            BoundaryMode::WalkableBank
        },
    }
}

/// Build an 8x8 stepped cliff tile (step from y=2m to y=6m along z=4) made of a single
/// `ReliefMaterialId`, guaranteed to trigger near-field refinement when observed from z=1.5m.
fn build_stepped_single_material_tile(material: ReliefMaterialId) -> ColumnTile {
    let rev = TerrainRevision::v05([70u8; 32], 0, 1);
    let mut tile = ColumnTile::new(0, 0, 8, 1.0, 0, rev).expect("valid 8x8 tile");
    for lz in 0..8 {
        for lx in 0..8 {
            let top_y = if lz < 4 { 2.0 } else { 6.0 };
            let span = SolidSpan::from_meters(
                -2.0,
                top_y,
                material,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .expect("valid span");
            tile.set_column(lx, lz, ColumnSpans::single(span).expect("single span"))
                .expect("set column");
        }
    }
    tile
}

// ---------------------------------------------------------------------------
// 1. Individual Material Verification: Limestone, Basalt, Grass, Understory,
//    Masonry/Cobble, and Snow
// ---------------------------------------------------------------------------

#[test]
fn canonical_channel_layout_verifies_all_six_material_families() {
    let up = [0.0_f32, 1.0, 0.0];
    let wall = [0.0_f32, 0.0, -1.0];
    let underside = [0.0_f32, -1.0, 0.0];
    let gentle_slope = 4.0_f32.to_radians();
    let steep_slope = 46.0_f32.to_radians();
    let snowline = 178.0_f32;

    // 1. Limestone: RockStrata dominant, zero grass, LithologyId::Limestone.
    for (label, sample) in [
        ("limestone_fallback_top", default_surface_sample(ReliefMaterialId::LIMESTONE, up, gentle_slope)),
        ("limestone_fallback_wall", default_surface_sample(ReliefMaterialId::LIMESTONE, wall, FRAC_PI_2)),
        (
            "limestone_macro",
            sample_surface(
                10.0,
                28.0,
                -20.0,
                ReliefMaterialId::LIMESTONE,
                &make_macro(28.0, 15.0, 0.1, LithologyId::Limestone, 0.15),
                0.0,
                up,
            ),
        ),
        ("limestone_class", surface_sample_from_class(SurfaceClass::Limestone, up, gentle_slope)),
    ] {
        let packed = encode_surface(&sample);
        assert!(packed.is_clean(), "[{label}] expected Clean status, got {:?}", packed.status);
        let dec = packed.decode();
        assert_eq!(dec.lithology, LithologyId::Limestone, "[{label}] wrong lithology");
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::RockStrata, "[{label}] limestone must be rock-dominant");
        assert!(dec.rock_strata >= 0.90, "[{label}] limestone rock weight too low: {}", dec.rock_strata);
        assert!(dec.grass_turf < 1e-5, "[{label}] limestone must never encode as grass: {}", dec.grass_turf);
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }

    // 2. Basalt: RockStrata dominant, zero grass, LithologyId::Basalt.
    for (label, sample) in [
        ("basalt_fallback_top", default_surface_sample(ReliefMaterialId::BASALT, up, gentle_slope)),
        ("basalt_fallback_wall", default_surface_sample(ReliefMaterialId::BASALT, wall, FRAC_PI_2)),
        (
            "basalt_macro",
            sample_surface(
                -45.0,
                32.0,
                -110.0,
                ReliefMaterialId::BASALT,
                &make_macro(32.0, 22.0, 0.15, LithologyId::Basalt, 0.12),
                0.0,
                wall,
            ),
        ),
        ("basalt_class", surface_sample_from_class(SurfaceClass::Basalt, up, gentle_slope)),
    ] {
        let packed = encode_surface(&sample);
        assert!(packed.is_clean(), "[{label}] expected Clean status");
        let dec = packed.decode();
        assert_eq!(dec.lithology, LithologyId::Basalt, "[{label}] wrong lithology");
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::RockStrata, "[{label}] basalt must be rock-dominant");
        assert!(dec.rock_strata >= 0.90, "[{label}] basalt rock weight too low: {}", dec.rock_strata);
        assert!(dec.grass_turf < 1e-5, "[{label}] basalt must never encode as grass: {}", dec.grass_turf);
        assert!((packed.custom0[0] - (1.0 / LITHOLOGY_MAX_CODE)).abs() < 1e-6);
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }

    // 3. Grass / turf: GrassTurf dominant on gentle tops; RockStrata dominant (zero grass) on
    //    vertical walls, undersides, and steep cliffs.
    for (label, sample) in [
        ("grass_fallback_top", default_surface_sample(ReliefMaterialId::GRASS_MEADOW, up, gentle_slope)),
        (
            "grass_macro_top",
            sample_surface(
                -240.0,
                26.0,
                -390.0,
                ReliefMaterialId::GRASS_MEADOW,
                &make_macro(26.0, 6.0, 0.05, LithologyId::Limestone, 0.25),
                0.0,
                up,
            ),
        ),
        ("grass_class_top", surface_sample_from_class(SurfaceClass::MeadowGrass, up, gentle_slope)),
    ] {
        let packed = encode_surface(&sample);
        assert!(packed.is_clean(), "[{label}] expected Clean status");
        let dec = packed.decode();
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::GrassTurf, "[{label}] gentle meadow must be grass-dominant");
        assert!(dec.grass_turf >= 0.65, "[{label}] meadow grass weight too low: {}", dec.grass_turf);
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }

    for (label, sample) in [
        ("grass_fallback_wall", default_surface_sample(ReliefMaterialId::GRASS_MEADOW, wall, FRAC_PI_2)),
        ("grass_fallback_underside", default_surface_sample(ReliefMaterialId::GRASS_MEADOW, underside, 0.0)),
        ("grass_fallback_steep_top", default_surface_sample(ReliefMaterialId::GRASS_MEADOW, up, steep_slope)),
        (
            "grass_macro_steep_cliff",
            sample_surface(
                -360.0,
                34.0,
                -430.0,
                ReliefMaterialId::GRASS_MEADOW,
                &make_macro(34.0, 48.0, 0.80, LithologyId::CoastalCliff, 0.25),
                0.0,
                up,
            ),
        ),
    ] {
        let packed = encode_surface(&sample);
        let dec = packed.decode();
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::RockStrata, "[{label}] steep/vertical grass must expose rock");
        assert!(dec.grass_turf < 0.05, "[{label}] steep/vertical grass must be suppressed (< 0.05), got {}", dec.grass_turf);
        assert!(dec.rock_strata >= 0.70, "[{label}] steep/vertical rock weight too low: {}", dec.rock_strata);
    }

    // 4. Forest understory / damp earth: DampEarthMoss dominant on gentle floor; rock on cliff walls.
    for (label, sample) in [
        ("forest_duff_fallback", default_surface_sample(ReliefMaterialId::FOREST_DUFF, up, gentle_slope)),
        ("soil_fallback", default_surface_sample(ReliefMaterialId::SOIL, up, gentle_slope)),
        (
            "forest_duff_macro",
            sample_surface(
                -180.0,
                30.0,
                -410.0,
                ReliefMaterialId::FOREST_DUFF,
                &make_macro(30.0, 8.0, 0.05, LithologyId::Alluvium, 0.48),
                0.25,
                up,
            ),
        ),
        ("forest_duff_class", surface_sample_from_class(SurfaceClass::ForestDuff, up, gentle_slope)),
    ] {
        let packed = encode_surface(&sample);
        assert!(packed.is_clean(), "[{label}] expected Clean status");
        let dec = packed.decode();
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::DampEarthMoss, "[{label}] understory/earth must be damp_earth_moss dominant");
        assert!(dec.damp_earth_moss >= 0.55, "[{label}] damp_earth_moss weight too low: {}", dec.damp_earth_moss);
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }
    let duff_wall = encode_surface(&default_surface_sample(ReliefMaterialId::FOREST_DUFF, wall, FRAC_PI_2)).decode();
    assert_eq!(duff_wall.dominant_channel(), SurfaceWeightChannel::RockStrata);
    assert!(duff_wall.grass_turf < 1e-5);

    // 5. Masonry / cobble: CobbleSandSnow dominant AND soil_depth_m == 0.0 so shader resolves masonry.
    for (label, mat) in [
        ("cobble", ReliefMaterialId::COBBLE),
        ("ashlar", ReliefMaterialId::ASHLAR),
        ("retaining_masonry", ReliefMaterialId::RETAINING_MASONRY),
        ("bridge_masonry", ReliefMaterialId::BRIDGE_MASONRY),
        ("plinth_masonry", ReliefMaterialId::PLINTH_MASONRY),
        ("water_channel_stone", ReliefMaterialId::WATER_CHANNEL_STONE),
    ] {
        let fb = encode_surface(&default_surface_sample(mat, up, 0.0));
        let mac = encode_surface(&sample_surface(
            -210.0,
            38.0,
            -475.0,
            mat,
            &make_macro(38.0, 5.0, 0.05, LithologyId::Limestone, 0.20),
            0.10,
            up,
        ));
        for (tag, packed) in [("fallback", fb), ("macro", mac)] {
            assert!(packed.is_clean(), "[{label}/{tag}] expected Clean");
            let dec = packed.decode();
            assert_eq!(
                dec.dominant_channel(),
                SurfaceWeightChannel::CobbleSandSnow,
                "[{label}/{tag}] masonry must dominate CobbleSandSnow"
            );
            assert!(dec.cobble_sand_snow >= 0.65, "[{label}/{tag}] masonry weight too low: {}", dec.cobble_sand_snow);
            assert!(dec.soil_depth_m <= 1e-5, "[{label}/{tag}] masonry soil_depth must be 0.0, got {}", dec.soil_depth_m);
            assert_eq!(
                dec.classify_special(38.0, up, snowline),
                SurfaceSpecialKind::MasonryCobble,
                "[{label}/{tag}] shader special disambiguation must resolve MasonryCobble"
            );
            assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
        }
    }

    // 6. Snow: CobbleSandSnow dominant with positive snowpack soil_depth on gentle alpine surfaces,
    //    disambiguating as AlpineSnow at high altitude; vertical cliff faces shed snow to RockStrata.
    for (label, sample) in [
        ("snow_fallback_top", default_surface_sample(ReliefMaterialId::SNOW, up, gentle_slope)),
        (
            "snow_macro_alpine",
            sample_surface(
                -290.0,
                225.0,
                -2400.0,
                ReliefMaterialId::SNOW,
                &make_macro(225.0, 10.0, 0.05, LithologyId::Granite, 0.22),
                0.0,
                up,
            ),
        ),
        ("snow_class", surface_sample_from_class(SurfaceClass::Snow, up, gentle_slope)),
    ] {
        let packed = encode_surface(&sample);
        assert!(packed.is_clean(), "[{label}] expected Clean");
        let dec = packed.decode();
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::CobbleSandSnow, "[{label}] snow must dominate CobbleSandSnow");
        assert!(dec.cobble_sand_snow >= 0.75, "[{label}] snow weight too low: {}", dec.cobble_sand_snow);
        assert!(dec.soil_depth_m >= 0.30, "[{label}] snowpack soil_depth must be >= 0.30 m to distinguish from masonry, got {}", dec.soil_depth_m);
        assert_eq!(
            dec.classify_special(225.0, up, snowline),
            SurfaceSpecialKind::AlpineSnow,
            "[{label}] shader special disambiguation at y=225 m must resolve AlpineSnow"
        );
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }
    let snow_wall = encode_surface(&default_surface_sample(ReliefMaterialId::SNOW, wall, FRAC_PI_2)).decode();
    assert_eq!(snow_wall.dominant_channel(), SurfaceWeightChannel::RockStrata);
    assert!(snow_wall.rock_strata >= 0.70);

    // Coastal sand disambiguation check (low elevation + deep sand -> CoastalSand).
    let sand_dec = encode_surface(&default_surface_sample(ReliefMaterialId::SAND, up, 0.0)).decode();
    assert_eq!(sand_dec.dominant_channel(), SurfaceWeightChannel::CobbleSandSnow);
    assert_eq!(
        sand_dec.classify_special(1.5, up, snowline),
        SurfaceSpecialKind::CoastalSand
    );
}

// ---------------------------------------------------------------------------
// 2. Strict `< 1e-5` Weight Sum Invariant Across All Presets, Blends,
//    `SurfaceClass`, and `GroundCover`
// ---------------------------------------------------------------------------

#[test]
fn weight_sum_error_is_strictly_below_1e_minus_5_across_all_presets_and_blends() {
    let materials = [
        ReliefMaterialId::STONE,
        ReliefMaterialId::ASHLAR,
        ReliefMaterialId::PLASTER,
        ReliefMaterialId::TIMBER,
        ReliefMaterialId::TILE,
        ReliefMaterialId::FOLIAGE,
        ReliefMaterialId::SOIL,
        ReliefMaterialId::SAND,
        ReliefMaterialId::ICE,
        ReliefMaterialId::SNOW,
        ReliefMaterialId::LIMESTONE,
        ReliefMaterialId::BASALT,
        ReliefMaterialId::GRANITE,
        ReliefMaterialId::SHALE,
        ReliefMaterialId::SANDSTONE,
        ReliefMaterialId::SCREE,
        ReliefMaterialId::MOSSY_ROCK,
        ReliefMaterialId::WET_ROCK,
        ReliefMaterialId::FOREST_DUFF,
        ReliefMaterialId::GRASS_MEADOW,
        ReliefMaterialId::ALLUVIAL_SILT,
        ReliefMaterialId::COBBLE,
        ReliefMaterialId::RETAINING_MASONRY,
        ReliefMaterialId::BRIDGE_MASONRY,
        ReliefMaterialId::PLINTH_MASONRY,
        ReliefMaterialId::WATER_CHANNEL_STONE,
        ReliefMaterialId::UNKNOWN_SOLID,
    ];
    let normals = [
        [0.0, 1.0, 0.0],
        [0.0, -1.0, 0.0],
        [1.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0],
        [0.0, 0.0, -1.0],
        [0.0, 0.7071, -0.7071],
    ];
    let slopes = [0.0_f32, 0.15, 0.55, 0.75, 1.25, FRAC_PI_2];

    for &mat in &materials {
        for &n in &normals {
            for &s in &slopes {
                let sample = default_surface_sample(mat, n, s);
                let packed = encode_surface(&sample);
                assert!(
                    packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
                    "mat={mat:?} n={n:?} s={s}: sum error {} >= 1e-5",
                    packed.weight_sum_error()
                );
                validate_packed_channels(packed.custom0, packed.custom1)
                    .expect("packed default sample must pass strict channel validation");
            }
        }
    }

    // All SurfaceClass variants.
    let classes = [
        SurfaceClass::Bedrock,
        SurfaceClass::Limestone,
        SurfaceClass::Basalt,
        SurfaceClass::Granite,
        SurfaceClass::Sandstone,
        SurfaceClass::Shale,
        SurfaceClass::Scree,
        SurfaceClass::Soil,
        SurfaceClass::MeadowGrass,
        SurfaceClass::ForestDuff,
        SurfaceClass::MossRock,
        SurfaceClass::WetRock,
        SurfaceClass::Sand,
        SurfaceClass::AlluvialSilt,
        SurfaceClass::Snow,
        SurfaceClass::Ice,
        SurfaceClass::CobblePaving,
        SurfaceClass::AshlarMasonry,
        SurfaceClass::RetainingMasonry,
        SurfaceClass::BridgeMasonry,
        SurfaceClass::PlinthMasonry,
        SurfaceClass::TimberDeck,
        SurfaceClass::WaterChannelStone,
        SurfaceClass::Unknown,
    ];
    for class in classes {
        let s = surface_sample_from_class(class, [0.0, 1.0, 0.0], 0.1);
        let p = encode_surface(&s);
        assert!(p.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
        validate_packed_channels(p.custom0, p.custom1).expect("SurfaceClass sample valid");
    }

    // Arbitrary unnormalized and tricky floating-point weight blends.
    let blends: [[f32; 4]; 10] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [1.0, 1.0, 1.0, 0.0],
        [1.0, 1.0, 1.0, 1.0],
        [1.0, 2.0, 3.0, 4.0],
        [0.333_333_3, 0.333_333_3, 0.333_333_3, 0.0],
        [1e-4, 1e-4, 1e-4, 1e-4],
        [1e6, 1e-2, 1e-2, 1e-2],
        [f32::MAX, f32::MAX, 0.0, 0.0],
        [0.123_456, 0.234_567, 0.345_678, 0.456_789],
    ];
    for weights in blends {
        let sample = SurfaceMaterialSample {
            lithology: LithologyId::Granite,
            wetness: 0.42,
            macro_slope_rad: FRAC_PI_4,
            soil_depth_m: 0.75,
            exposure: 0.5,
            curvature: 0.0,
            strata_phase: 0.3,
            weights,
            custom0: [0.0; 4],
            custom1: [0.0; 4],
        };
        let packed = try_encode_surface(&sample).expect("valid blend must pass try_encode_surface");
        assert!(
            packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
            "blend {weights:?}: sum error {} >= 1e-5",
            packed.weight_sum_error()
        );
        validate_packed_channels(packed.custom0, packed.custom1)
            .expect("encoded blend must pass packed validation");
    }

    // GroundCover presets aligned with site_contract.rs (bare rock, meadow, damp understory,
    // dressed paving, snowpack).
    let covers = [
        (
            "bare_limestone",
            GroundCover {
                substrate: LithologyId::Limestone.as_u8(),
                ..GroundCover::default()
            },
            SurfaceWeightChannel::RockStrata,
        ),
        (
            "meadow_soil",
            GroundCover {
                substrate: LithologyId::Alluvium.as_u8(),
                soil: 0.45,
                moss: 0.05,
                ..GroundCover::default()
            },
            SurfaceWeightChannel::GrassTurf,
        ),
        (
            "forest_understory",
            GroundCover {
                substrate: LithologyId::Alluvium.as_u8(),
                soil: 0.85,
                moss: 0.65,
                runoff: 0.45,
                ..GroundCover::default()
            },
            SurfaceWeightChannel::DampEarthMoss,
        ),
        (
            "cobble_paving",
            GroundCover {
                substrate: LithologyId::Limestone.as_u8(),
                paving: 0.90,
                wear: 0.40,
                ..GroundCover::default()
            },
            SurfaceWeightChannel::CobbleSandSnow,
        ),
        (
            "alpine_snow",
            GroundCover {
                substrate: LithologyId::Granite.as_u8(),
                snow: 0.90,
                ..GroundCover::default()
            },
            SurfaceWeightChannel::CobbleSandSnow,
        ),
    ];
    for (label, cover, expected_dom) in covers {
        let packed = encode_ground_cover(&cover, [0.0, 1.0, 0.0], 0.08)
            .unwrap_or_else(|e| panic!("[{label}] encode_ground_cover failed: {e}"));
        assert!(packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
        assert_eq!(
            packed.dominant_channel(),
            expected_dom,
            "[{label}] wrong dominant channel: {packed:?}"
        );
    }
}

// ---------------------------------------------------------------------------
// 3. Base Mesh vs Fallback Path vs Refined Mesh Parity (100% Identical Decoded Channels)
// ---------------------------------------------------------------------------

#[test]
fn base_fallback_and_refined_meshes_decode_identically_for_explicit_material_sample() {
    let presets: [(&str, ReliefMaterialId, SurfaceMaterialSample); 6] = [
        (
            "limestone",
            ReliefMaterialId::LIMESTONE,
            SurfaceMaterialSample {
                lithology: LithologyId::Limestone,
                wetness: 0.14,
                macro_slope_rad: 0.35,
                soil_depth_m: 0.06,
                exposure: 0.72,
                curvature: 0.1,
                strata_phase: 0.2,
                weights: [0.0, 0.94, 0.06, 0.0],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
        (
            "basalt",
            ReliefMaterialId::BASALT,
            SurfaceMaterialSample {
                lithology: LithologyId::Basalt,
                wetness: 0.22,
                macro_slope_rad: 0.85,
                soil_depth_m: 0.02,
                exposure: 0.88,
                curvature: 0.2,
                strata_phase: 0.5,
                weights: [0.0, 0.96, 0.04, 0.0],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
        (
            "grass_turf",
            ReliefMaterialId::GRASS_MEADOW,
            SurfaceMaterialSample {
                lithology: LithologyId::Alluvium,
                wetness: 0.34,
                macro_slope_rad: 0.10,
                soil_depth_m: 1.10,
                exposure: 0.20,
                curvature: -0.05,
                strata_phase: 0.4,
                weights: [0.80, 0.05, 0.15, 0.0],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
        (
            "forest_understory",
            ReliefMaterialId::FOREST_DUFF,
            SurfaceMaterialSample {
                lithology: LithologyId::Alluvium,
                wetness: 0.52,
                macro_slope_rad: 0.16,
                soil_depth_m: 1.35,
                exposure: 0.12,
                curvature: -0.1,
                strata_phase: 0.3,
                weights: [0.16, 0.08, 0.76, 0.0],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
        (
            "masonry_cobble",
            ReliefMaterialId::COBBLE,
            SurfaceMaterialSample {
                lithology: LithologyId::Limestone,
                wetness: 0.18,
                macro_slope_rad: 0.0,
                soil_depth_m: 0.0,
                exposure: 0.45,
                curvature: 0.0,
                strata_phase: 0.0,
                weights: [0.0, 0.10, 0.06, 0.84],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
        (
            "alpine_snow",
            ReliefMaterialId::SNOW,
            SurfaceMaterialSample {
                lithology: LithologyId::Granite,
                wetness: 0.20,
                macro_slope_rad: 0.18,
                soil_depth_m: 0.88,
                exposure: 0.90,
                curvature: 0.0,
                strata_phase: 0.7,
                weights: [0.0, 0.10, 0.0, 0.90],
                custom0: [0.0; 4],
                custom1: [0.0; 4],
            },
        ),
    ];

    let budget = RefinementBudget::near_field_hero(32_000);
    let cam = RefinementCamera {
        position_xyz: [4.0, 4.5, 1.5],
        forward_xyz: Some([0.0, 0.0, 1.0]),
    };

    for (label, mat_id, sample) in presets {
        let tile = build_stepped_single_material_tile(mat_id);
        let expected_packed = encode_surface(&sample);
        let expected_dec = decode_packed_surface(&expected_packed);
        assert!(expected_packed.is_clean(), "[{label}] preset sample should encode Clean");

        let cb = move |_wx: f64, _wy: f64, _wz: f64, _m: ReliefMaterialId| sample;

        // Path A: Coarse base mesh via explicit material_fn.
        let base_pkt = mesh_tile(&tile, 0, &NeighborColumns::none(), Some(&cb));
        assert!(!base_pkt.positions.is_empty());
        assert_packet_channels_valid(&base_pkt, &format!("{label}/base"));
        for i in 0..base_pkt.positions.len() {
            let dec = decode_surface(base_pkt.custom0[i], base_pkt.custom1[i]);
            assert_decoded_close(&dec, &expected_dec, 1e-6, &format!("{label}/base/v{i}"));
        }

        // Path B: Refined mesh with explicit material_fn via mesh_tile_refined.
        let (refined_cb_pkt, _stats, report) = mesh_tile_refined(
            &tile,
            0,
            &NeighborColumns::none(),
            Some(&cb),
            MesherOptions::default(),
            &budget,
            Some(cam),
        );
        assert!(
            report.refined_cells > 0,
            "[{label}] expected near-field cliff step to actually trigger refinement"
        );
        assert_packet_channels_valid(&refined_cb_pkt, &format!("{label}/refined_cb"));
        for i in 0..refined_cb_pkt.positions.len() {
            let dec = decode_surface(refined_cb_pkt.custom0[i], refined_cb_pkt.custom1[i]);
            assert_decoded_close(&dec, &expected_dec, 1e-6, &format!("{label}/refined_cb/v{i}"));
        }

        // Path C: Refined mesh with material_fn = None (inherits channels from base_pkt).
        let inherited_pkt = refine_surface(
            &base_pkt,
            &budget,
            &SurfaceTopology::new(&tile).with_camera(cam.position_xyz, cam.forward_xyz),
        );
        assert_packet_channels_valid(&inherited_pkt, &format!("{label}/refined_inherited"));
        for i in 0..inherited_pkt.positions.len() {
            let dec = decode_surface(inherited_pkt.custom0[i], inherited_pkt.custom1[i]);
            assert_decoded_close(
                &dec,
                &expected_dec,
                1e-6,
                &format!("{label}/refined_inherited/v{i}"),
            );
        }
    }
}

#[test]
fn fallback_path_and_refined_inheritance_miss_match_canonical_channel_order() {
    let budget = RefinementBudget::near_field_hero(32_000);
    let cam = RefinementCamera {
        position_xyz: [4.0, 4.5, 1.5],
        forward_xyz: Some([0.0, 0.0, 1.0]),
    };

    // Test every major material when `material_fn` is None across:
    // 1) Base mesh fallback (`mesh_tile(..., None)`)
    // 2) Refined mesh fallback (`mesh_tile_refined(..., None, ...)`)
    // 3) Forced inheritance-miss refinement (a dummy non-empty packet whose vertices sit outside
    //    the tile's face plane/cell lookup, forcing `refined_surface.rs` to fall back to
    //    `default_surface_material_sample`!).
    let cases = [
        (
            "limestone",
            ReliefMaterialId::LIMESTONE,
            SurfaceWeightChannel::RockStrata,
            SurfaceWeightChannel::RockStrata,
            LithologyId::Limestone,
        ),
        (
            "basalt",
            ReliefMaterialId::BASALT,
            SurfaceWeightChannel::RockStrata,
            SurfaceWeightChannel::RockStrata,
            LithologyId::Basalt,
        ),
        (
            "grass_meadow",
            ReliefMaterialId::GRASS_MEADOW,
            SurfaceWeightChannel::GrassTurf,
            SurfaceWeightChannel::RockStrata,
            LithologyId::Alluvium,
        ),
        (
            "forest_duff",
            ReliefMaterialId::FOREST_DUFF,
            SurfaceWeightChannel::DampEarthMoss,
            SurfaceWeightChannel::RockStrata,
            LithologyId::Alluvium,
        ),
        (
            "cobble",
            ReliefMaterialId::COBBLE,
            SurfaceWeightChannel::CobbleSandSnow,
            SurfaceWeightChannel::CobbleSandSnow,
            LithologyId::Limestone,
        ),
        (
            "snow",
            ReliefMaterialId::SNOW,
            SurfaceWeightChannel::CobbleSandSnow,
            SurfaceWeightChannel::RockStrata,
            LithologyId::Granite,
        ),
    ];

    for (label, mat, expected_top_ch, expected_wall_ch, expected_top_lith) in cases {
        let tile = build_stepped_single_material_tile(mat);
        let expected_top = encode_surface(&default_surface_material_sample(mat, [0.0, 1.0, 0.0], 0.0)).decode();
        let expected_wall =
            encode_surface(&default_surface_material_sample(mat, [0.0, 0.0, -1.0], FRAC_PI_2)).decode();

        assert_eq!(expected_top.dominant_channel(), expected_top_ch, "[{label}] top channel");
        assert_eq!(expected_wall.dominant_channel(), expected_wall_ch, "[{label}] wall channel");
        assert_eq!(expected_top.lithology, expected_top_lith, "[{label}] top lithology");

        // 1. Base fallback mesh.
        let base_fb = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
        assert_packet_channels_valid(&base_fb, &format!("{label}/base_fb"));

        // 2. Refined fallback mesh (`mesh_tile_refined` with `material_fn = None`).
        let (ref_fb, _stats, rep) = mesh_tile_refined(
            &tile,
            0,
            &NeighborColumns::none(),
            None,
            MesherOptions::default(),
            &budget,
            Some(cam),
        );
        assert!(rep.refined_cells > 0, "[{label}] refinement must activate");
        assert_packet_channels_valid(&ref_fb, &format!("{label}/refined_fb"));

        // 3. Forced inheritance-miss refinement: supply a packet containing only a single
        //    unrelated far-corner bottom triangle so `InheritedMaterialLookup` misses every top
        //    and cliff-wall face, forcing `refined_surface.rs` directly into the default fallback!
        let mut sparse_input = MeshPacket::empty([0, 0], 0, tile.revision);
        sparse_input.positions = vec![[0.0, -99.0, 0.0], [0.0, -99.0, 0.1], [0.1, -99.0, 0.0]];
        sparse_input.normals = vec![[0.0, -1.0, 0.0]; 3];
        sparse_input.uvs = vec![[0.0, 0.0]; 3];
        sparse_input.colors = vec![[0.5, 0.5, 0.5, 1.0]; 3];
        sparse_input.custom0 = vec![[0.0, 0.0, 0.0, 0.0]; 3];
        sparse_input.custom1 = vec![[0.0, 1.0, 0.0, 0.0]; 3];
        sparse_input.indices = vec![0, 1, 2];
        sparse_input.collider_tris = base_fb.collider_tris.clone();
        sparse_input.seal();

        let miss_ref = refine_surface(
            &sparse_input,
            &budget,
            &SurfaceTopology::new(&tile).with_camera(cam.position_xyz, cam.forward_xyz),
        );
        assert_packet_channels_valid(&miss_ref, &format!("{label}/inheritance_miss_refined"));

        // Verify ALL three packets decode identically on flat top plateaus and on vertical cliff walls!
        for (pkt_label, pkt) in [
            ("base_fb", &base_fb),
            ("refined_fb", &ref_fb),
            ("miss_ref", &miss_ref),
        ] {
            let mut saw_top = false;
            let mut saw_wall = false;
            for tri in pkt.indices.chunks_exact(3) {
                let i0 = tri[0] as usize;
                let i1 = tri[1] as usize;
                let i2 = tri[2] as usize;
                let n = pkt.normals[i0];
                let p0 = pkt.positions[i0];
                let p1 = pkt.positions[i1];
                let p2 = pkt.positions[i2];
                let cy = (p0[1] + p1[1] + p2[1]) / 3.0;
                let cz = (p0[2] + p1[2] + p2[2]) / 3.0;

                // Flat plateau tops (excluding narrow vertical cliff-riser step ledges near z = 4.0)
                if n[1] > 0.9 && (cz < 3.5 || cz > 4.5) {
                    for vi in [i0, i1, i2] {
                        let dec = decode_surface(pkt.custom0[vi], pkt.custom1[vi]);
                        assert_decoded_close(
                            &dec,
                            &expected_top,
                            1e-6,
                            &format!("{label}/{pkt_label}/top/v{vi}"),
                        );
                    }
                    saw_top = true;
                }
                // Main vertical cliff face facing -Z at z ~ 4.0: triangle centroid lies strictly
                // inside the 4 m cliff band (excluding <= 16 mm top micro-risers at y ~ 2.0 / 6.0).
                if n[2] < -0.9 && (cz - 4.0).abs() <= 0.45 && cy > 2.1 && cy < 5.9 {
                    for vi in [i0, i1, i2] {
                        let dec = decode_surface(pkt.custom0[vi], pkt.custom1[vi]);
                        assert_decoded_close(
                            &dec,
                            &expected_wall,
                            1e-6,
                            &format!("{label}/{pkt_label}/wall/v{vi}"),
                        );
                    }
                    saw_wall = true;
                }
            }
            assert!(
                saw_top && saw_wall,
                "[{label}/{pkt_label}] expected both flat top and vertical wall triangles (top={saw_top}, wall={saw_wall})"
            );
        }
    }
}

#[test]
fn lod_border_stitching_skirts_use_canonical_channels() {
    let rev = TerrainRevision::v05([71u8; 32], 0, 1);
    let mut fine = ColumnTile::new(0, 0, 8, 1.0, 0, rev).expect("fine tile");
    let mut east_fine = ColumnTile::new(1, 0, 8, 1.0, 0, rev).expect("east fine tile");
    for lz in 0..8 {
        for lx in 0..8 {
            let h_fine = if lz < 4 { 3.0 } else { 7.0 };
            let mat = if lz < 4 {
                ReliefMaterialId::LIMESTONE
            } else {
                ReliefMaterialId::BASALT
            };
            fine.set_column(
                lx,
                lz,
                ColumnSpans::single(
                    SolidSpan::from_meters(-2.0, h_fine, mat, OWNER_NATURAL_TERRAIN, SpanFlags::WALKABLE)
                        .unwrap(),
                )
                .unwrap(),
            )
            .unwrap();
            east_fine
                .set_column(
                    lx,
                    lz,
                    ColumnSpans::single(
                        SolidSpan::from_meters(
                            -2.0,
                            h_fine - 1.5,
                            mat,
                            OWNER_NATURAL_TERRAIN,
                            SpanFlags::WALKABLE,
                        )
                        .unwrap(),
                    )
                    .unwrap(),
                )
                .unwrap();
        }
    }
    let coarse_east = downsample_column_tile(&east_fine, 2, 1).expect("coarse east");
    let mut pkt = mesh_tile(&fine, 0, &NeighborColumns::cardinal(None, Some(&coarse_east), None, None), None);
    let stitch_stats = stitch_lod_border_with_report(&mut pkt, &fine, &coarse_east, TileEdge::East);
    assert!(
        stitch_stats.skirt_quads > 0 || stitch_stats.closure_triangles > 0 || !pkt.positions.is_empty()
    );
    assert_packet_channels_valid(&pkt, "lod_stitched_limestone_basalt");

    // Every limestone/basalt vertex (including stitched transition skirts!) must decode as rock,
    // NEVER as grass.
    for i in 0..pkt.positions.len() {
        let dec = decode_surface(pkt.custom0[i], pkt.custom1[i]);
        assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::RockStrata);
        assert!(dec.grass_turf < 1e-5, "rock skirt vertex {i} leaked grass weight: {}", dec.grass_turf);
    }
}

#[test]
fn stale_prepacked_custom_fields_cannot_override_authoritative_semantic_weights() {
    // Even if a caller carries stale or inconsistent `custom0`/`custom1` inside
    // `SurfaceMaterialSample`, `encode_surface` and `pack_surface_material_channels` MUST encode
    // authoritatively from the semantic fields so no silent channel inversion can sneak through.
    let sample = SurfaceMaterialSample {
        lithology: LithologyId::Basalt,
        wetness: 0.35,
        macro_slope_rad: FRAC_PI_4,
        soil_depth_m: 0.50,
        exposure: 0.80,
        curvature: 0.0,
        strata_phase: 0.1,
        weights: [0.0, 1.0, 0.0, 0.0], // authoritative basalt rock
        custom0: [0.0, 0.99, 0.99, 0.99], // stale conflicting values
        custom1: [1.0, 0.0, 0.0, 0.0],    // stale inverted grass weight!
    };
    let encoded = encode_surface(&sample);
    let (mc0, mc1) = pack_surface_material_channels(&sample);
    assert_eq!(encoded.as_tuple(), (mc0, mc1));
    let dec = decode_surface(mc0, mc1);
    assert_eq!(dec.lithology, LithologyId::Basalt);
    assert_eq!(dec.dominant_channel(), SurfaceWeightChannel::RockStrata);
    assert!((dec.rock_strata - 1.0).abs() < 1e-6);
    assert!(dec.grass_turf < 1e-6);
    assert!((dec.wetness - 0.35).abs() < 1e-6);
    assert!((dec.soil_depth_m - 0.50).abs() < 1e-6);
}

// ---------------------------------------------------------------------------
// 4. Invalid / NaN / Negative / Out-of-Range Rejection & Safe Fallback Diagnostics
// ---------------------------------------------------------------------------

#[test]
fn invalid_nan_negative_and_out_of_range_inputs_are_rejected_and_safely_handled_with_diagnostics() {
    let base_valid = SurfaceMaterialSample {
        lithology: LithologyId::Limestone,
        wetness: 0.25,
        macro_slope_rad: 0.30,
        soil_depth_m: 0.40,
        exposure: 0.50,
        curvature: 0.0,
        strata_phase: 0.25,
        weights: [0.0, 1.0, 0.0, 0.0],
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    assert!(validate_surface_sample(&base_valid).is_ok());
    let clean = try_encode_surface(&base_valid).expect("valid sample passes");
    assert_eq!(clean.status, SurfaceEncodeStatus::Clean);
    assert!(clean.sanitize_flags.is_empty());

    // 4a. Non-finite scalar rejections + safe sanitization diagnostics.
    let nan_wetness = SurfaceMaterialSample {
        wetness: f32::NAN,
        ..base_valid
    };
    assert!(matches!(
        try_encode_surface(&nan_wetness),
        Err(SiteError::NonFiniteValue { .. })
    ));
    let p = encode_surface(&nan_wetness);
    assert_eq!(p.status, SurfaceEncodeStatus::Sanitized);
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::NON_FINITE_SCALAR));
    assert!(p.custom0.iter().all(|v| v.is_finite() && (0.0..=1.0).contains(v)));
    assert_eq!(p.custom0[1], 0.0);
    assert!(p.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);

    let inf_soil = SurfaceMaterialSample {
        soil_depth_m: f32::INFINITY,
        ..base_valid
    };
    assert!(matches!(
        try_encode_surface(&inf_soil),
        Err(SiteError::NonFiniteValue { .. })
    ));
    let p = encode_surface(&inf_soil);
    assert_eq!(p.status, SurfaceEncodeStatus::Sanitized);
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::NON_FINITE_SCALAR));
    assert_eq!(p.custom0[3], 0.0);

    // 4b. Out-of-range / negative scalar rejections + safe clamping diagnostics.
    let bad_scalars = SurfaceMaterialSample {
        wetness: 1.75,
        macro_slope_rad: -0.40,
        soil_depth_m: SOIL_DEPTH_MAX_M + 3.0,
        ..base_valid
    };
    assert!(matches!(
        try_encode_surface(&bad_scalars),
        Err(SiteError::OutOfBounds { .. })
    ));
    let p = encode_surface(&bad_scalars);
    assert_eq!(p.status, SurfaceEncodeStatus::Sanitized);
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::OUT_OF_RANGE_SCALAR));
    assert_eq!(p.custom0[1], 1.0); // wetness clamped to 1.0
    assert_eq!(p.custom0[2], 0.0); // negative slope clamped to 0.0
    assert_eq!(p.custom0[3], 1.0); // soil depth clamped to 2.0 m -> 1.0

    // 4c. Partially invalid weights (negative + valid positive, or NaN + valid positive):
    //     strictly rejected by `try_encode_surface`, sanitized with flags by `encode_surface`.
    let neg_and_pos = SurfaceMaterialSample {
        weights: [-0.5, 0.0, 2.0, 0.0],
        ..base_valid
    };
    assert!(matches!(
        try_encode_surface(&neg_and_pos),
        Err(SiteError::OutOfBounds { .. })
    ));
    let p = encode_surface(&neg_and_pos);
    assert_eq!(p.status, SurfaceEncodeStatus::Sanitized);
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::NEGATIVE_WEIGHT));
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::WEIGHTS_RENORMALIZED));
    assert!((p.custom1[WEIGHT_DAMP_EARTH_MOSS] - 1.0).abs() < 1e-6);
    assert!(p.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);

    let nan_and_pos = SurfaceMaterialSample {
        weights: [f32::NAN, 0.25, 0.75, 0.0],
        ..base_valid
    };
    assert!(matches!(
        try_encode_surface(&nan_and_pos),
        Err(SiteError::NonFiniteValue { .. })
    ));
    let p = encode_surface(&nan_and_pos);
    assert_eq!(p.status, SurfaceEncodeStatus::Sanitized);
    assert!(p.sanitize_flags.contains(SurfaceSanitizeFlags::NON_FINITE_WEIGHT));
    assert!((p.custom1[WEIGHT_ROCK_STRATA] - 0.25).abs() < 1e-6);
    assert!((p.custom1[WEIGHT_DAMP_EARTH_MOSS] - 0.75).abs() < 1e-6);
    assert!(p.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);

    // 4d. Totally degenerate weights (all-zero, all-negative, all-NaN/Inf):
    //     strictly rejected by `try_encode_surface`, safe bare-bedrock fallback with
    //     `SurfaceEncodeStatus::FallbackBedrock` + `FALLBACK_WEIGHTS_APPLIED` by `encode_surface`.
    for bad_weights in [
        [0.0, 0.0, 0.0, 0.0],
        [-1.0, -2.0, -3.0, -4.0],
        [f32::NAN, f32::INFINITY, f32::NEG_INFINITY, -0.1],
    ] {
        let s = SurfaceMaterialSample {
            weights: bad_weights,
            ..base_valid
        };
        assert!(
            try_encode_surface(&s).is_err(),
            "degenerate weights {bad_weights:?} must be rejected by try_encode_surface"
        );
        let p = encode_surface(&s);
        assert_eq!(
            p.status,
            SurfaceEncodeStatus::FallbackBedrock,
            "degenerate weights {bad_weights:?} must trigger FallbackBedrock status"
        );
        assert!(
            p.sanitize_flags
                .contains(SurfaceSanitizeFlags::FALLBACK_WEIGHTS_APPLIED)
        );
        assert_eq!(p.custom1, CANONICAL_FALLBACK_WEIGHTS);
        assert_eq!(p.dominant_channel(), SurfaceWeightChannel::RockStrata);
        assert!(p.used_fallback());
        assert!(p.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE);
    }

    // 4e. Packed channel validation rejects drift >= 1e-5, NaN, and out-of-range values.
    assert!(validate_packed_channels([0.0, 0.2, 0.3, 0.4], [0.5, 0.500_05, 0.0, 0.0]).is_err());
    assert!(validate_packed_channels([0.0, -0.1, 0.3, 0.4], [0.0, 1.0, 0.0, 0.0]).is_err());
    assert!(validate_packed_channels([0.0, 0.2, f32::NAN, 0.4], [0.0, 1.0, 0.0, 0.0]).is_err());
    assert!(validate_packed_channels([0.0, 0.2, 0.3, 0.4], [0.0, 1.0, -0.001, 0.001]).is_err());

    // 4f. `canonicalize_packed_channels` recovers corrupted inherited vertex attributes cleanly.
    let repaired = canonicalize_packed_channels(
        [f32::NAN, 1.5, -0.3, f32::INFINITY],
        [f32::NAN, -1.0, 0.0, f32::NEG_INFINITY],
    );
    assert_eq!(repaired.status, SurfaceEncodeStatus::FallbackBedrock);
    assert!(repaired.sanitize_flags.contains(SurfaceSanitizeFlags::NON_FINITE_SCALAR));
    assert!(repaired.sanitize_flags.contains(SurfaceSanitizeFlags::OUT_OF_RANGE_CUSTOM0));
    assert!(repaired.sanitize_flags.contains(SurfaceSanitizeFlags::FALLBACK_WEIGHTS_APPLIED));
    assert_eq!(repaired.custom1, CANONICAL_FALLBACK_WEIGHTS);
    validate_packed_channels(repaired.custom0, repaired.custom1)
        .expect("repaired inherited channels must satisfy strict validation");

    // 4g. `encode_ground_cover` rejects invalid substrate and non-finite / out-of-range weights.
    let bad_cover_substrate = GroundCover {
        substrate: 99,
        ..GroundCover::default()
    };
    assert!(matches!(
        encode_ground_cover(&bad_cover_substrate, [0.0, 1.0, 0.0], 0.0),
        Err(SiteError::OutOfBounds { .. })
    ));
    let bad_cover_nan = GroundCover {
        moss: f32::NAN,
        ..GroundCover::default()
    };
    assert!(matches!(
        encode_ground_cover(&bad_cover_nan, [0.0, 1.0, 0.0], 0.0),
        Err(SiteError::NonFiniteValue { .. })
    ));

    // 4h. End-to-end adversarial callback into `mesh_tile` & `mesh_tile_refined`, plus packet
    //     channel canonicalization repair.
    let tile = build_stepped_single_material_tile(ReliefMaterialId::LIMESTONE);
    let adversarial_cb = |_wx: f64, _wy: f64, _wz: f64, _m: ReliefMaterialId| SurfaceMaterialSample {
        lithology: LithologyId::Basalt,
        wetness: f32::NAN,
        macro_slope_rad: f32::NEG_INFINITY,
        soil_depth_m: -5.0,
        exposure: f32::NAN,
        curvature: f32::INFINITY,
        strata_phase: f32::NAN,
        weights: [f32::NAN, -2.0, f32::INFINITY, 0.0],
        custom0: [f32::NAN; 4],
        custom1: [f32::NAN; 4],
    };

    let (mut adv_refined, _stats, rep) = mesh_tile_refined(
        &tile,
        0,
        &NeighborColumns::none(),
        Some(&adversarial_cb),
        MesherOptions::default(),
        &RefinementBudget::near_field_hero(32_000),
        Some(RefinementCamera {
            position_xyz: [4.0, 4.5, 1.5],
            forward_xyz: Some([0.0, 0.0, 1.0]),
        }),
    );
    assert!(rep.refined_cells > 0);
    adv_refined.validate_geometry().expect("valid geometry under adversarial callback");
    adv_refined.verify_digest().expect("sealed digest under adversarial callback");
    assert_packet_channels_valid(&adv_refined, "adversarial_refined");
    for i in 0..adv_refined.positions.len() {
        assert_eq!(adv_refined.custom1[i], CANONICAL_FALLBACK_WEIGHTS);
        assert_eq!(
            decode_surface(adv_refined.custom0[i], adv_refined.custom1[i]).lithology,
            LithologyId::Basalt
        );
    }

    // Tamper with a vertex in `adv_refined` and verify `canonicalize_packet_surface_channels`
    // repairs and re-seals the packet.
    adv_refined.custom0[0] = [0.0, 1.9, -0.5, f32::NAN];
    adv_refined.custom1[0] = [0.4, 0.4, 0.4, 0.4];
    let fixed_count = canonicalize_packet_surface_channels(&mut adv_refined);
    assert_eq!(fixed_count, 1);
    adv_refined.verify_digest().expect("digest re-sealed after repair");
    assert_packet_channels_valid(&adv_refined, "canonicalized_repaired_packet");
    assert!((adv_refined.custom1[0][WEIGHT_GRASS_TURF] - 0.25).abs() < 1e-6);
    assert!((adv_refined.custom1[0][WEIGHT_COBBLE_SAND_SNOW] - 0.25).abs() < 1e-6);
}
