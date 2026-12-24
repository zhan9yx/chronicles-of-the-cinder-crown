use seed_core::relief::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use seed_core::relief::micro_surface::{
    SurfaceBase, SurfaceCell, SurfaceField, SurfaceMasks, SurfacePatch, MAX_DELTA_MM, PATCH_SIDE,
    PATCH_STRIDE,
};
use seed_core::relief::road_detail::{DetailedRoad, RoadGrade};
use seed_core::relief::stamp_blend::{StampPlacement, SurfaceStamp};
use seed_core::relief::{PointQ, ReliefMaterialId as Mat, SpanFlags, SurfaceHit, Q};
use serde_json::{json, Value};

fn base() -> SurfaceBase {
    SurfaceBase {
        y_q: Q(2025),
        material: Mat::GRASS_MEADOW,
        moisture: 255,
        masks: Default::default(),
    }
}

fn road(grade: RoadGrade, traffic: u8) -> DetailedRoad {
    let section = RoadSection::new_surface(
        "test_path",
        vec![
            RoadPointQ::from_meters(-40., 0., 0.).unwrap(),
            RoadPointQ::from_meters(40., 2., 0.).unwrap(),
        ],
        Q(8_000),
        RoadTransitionProfile::GrassSlope,
    );
    DetailedRoad::new(&section, grade, traffic).unwrap()
}

fn stamp_file(delta: i16, material: u16) -> Value {
    let n = 40 * 40;
    json!({
        "schemaVersion":1,"sourceAssetId":"local_bed","scaleSemantic":"world_scale",
        "previewOnlyMesh":false, "axisXZ":[0,1],"referenceYM":300,
        "grid":{"originXM":-1,"originZM":-1,"cellSizeM":0.05,"width":40,"depth":40},
        "heightDeltaMm":vec![delta;n], "coverage":vec![1;n],"semanticMaterialIds":vec![material;n]
    })
}

#[test]
fn grid_owns_negative_half_open_tiles_and_both_shared_halo_rows() {
    assert_eq!(
        SurfacePatch::tile_at(PointQ::from_raw(-1, -16001)),
        [-1, -2]
    );
    assert_eq!(SurfacePatch::tile_at(PointQ::from_raw(-16000, 0)), [-1, 0]);
    let stamp = SurfaceStamp::from_json(&stamp_file(100, 2).to_string()).unwrap();
    let placement = StampPlacement::new(&stamp, PointQ::ZERO, [1., 1.], 1, 0).unwrap();
    let field = SurfaceField {
        seed: 75,
        roads: &[road(RoadGrade::Post, 255)],
        stamps: &[placement],
        layer: 0,
    };
    let make = |tile| {
        SurfacePatch::generate(tile, &field, |p| {
            Ok(SurfaceBase {
                y_q: Q(p.x_q.0.div_euclid(15) + p.z_q.0.div_euclid(20)),
                ..base()
            })
        })
        .unwrap()
    };
    let a = make([-1, -1]);
    let b = make([0, -1]);
    let c = make([-1, 0]);
    assert_eq!(a.origin_mm, [-8000, -8000]);
    assert_eq!(a.pitch_mm, 50);
    assert_eq!(a.height_delta_mm.len(), PATCH_STRIDE * PATCH_STRIDE);
    assert_eq!(a, make([-1, -1]));
    for k in -1..=PATCH_SIDE {
        for i in -1..=0 {
            assert_eq!(a.cell(PATCH_SIDE + i, k).unwrap(), b.cell(i, k).unwrap());
            assert_eq!(a.cell(k, PATCH_SIDE + i).unwrap(), c.cell(k, i).unwrap());
        }
    }
    assert!(a.cell(-2, 0).is_none());
    assert!(SurfacePatch::generate([i64::MAX, 0], &field, |_| Ok(base())).is_err());
    let field = SurfaceField::default();
    let plain = SurfacePatch::generate([0, 0], &field, |_| Ok(base())).unwrap();
    assert!(plain.height_delta_mm.iter().all(|h| h % 50 == 0));
    assert!(plain.height_delta_mm.iter().any(|h| *h > 0));
    assert!(plain.height_delta_mm.iter().any(|h| *h < 0));
    let changed =
        SurfacePatch::generate([0, 0], &SurfaceField { seed: 1, ..field }, |_| Ok(base())).unwrap();
    assert_ne!(plain.height_delta_mm, changed.height_delta_mm);
}

#[test]
fn six_grades_erode_whole_stones_and_grass_never_reappears_in_paving_channels() {
    use RoadGrade::*;
    let mut previous = 1.01;
    for (grade, min, max) in [
        (Ceremonial, 0.90, 1.),
        (Commercial, 0.75, 0.95),
        (Residential, 0.45, 0.80),
        (Post, 0.30, 0.65),
        (Rural, 0.10, 0.45),
        (Trail, 0., 0.15),
    ] {
        let field = SurfaceField {
            roads: &[road(grade, 255)],
            ..Default::default()
        };
        for material in [Mat::ASHLAR, Mat::TILE] {
            let slab = field.sample(PointQ::ZERO, SurfaceBase { material, ..base() });
            assert_eq!(slab.material, material);
            assert!(!slab.grass_allowed());
            assert_eq!(slab.channels([0., 1., 0.], 0.).custom1[0], 0.);
        }
        let mut paved = 0;
        let mut total = 0;
        for x in -70..70 {
            for z in -6..6 {
                let cell = field.sample(PointQ::from_raw(x * 900, z * 500 + 250), base());
                assert_eq!(cell.coverage, 255);
                if cell.flags & SurfaceCell::PAVED != 0 {
                    assert!(!cell.grass_allowed());
                    assert_eq!(cell.channels([0., 1., 0.], 0.).custom1[0], 0.);
                    paved += 1;
                }
                total += 1;
            }
        }
        let ratio = f64::from(paved) / f64::from(total);
        assert!(
            (min..=max).contains(&ratio) && ratio < previous,
            "{grade:?} {ratio}"
        );
        previous = ratio;
    }
}

#[test]
fn paired_wheel_troughs_respond_to_traffic_and_wetness_with_raised_irregular_shoulders() {
    let busy = SurfaceField {
        roads: &[road(RoadGrade::Rural, 255)],
        ..Default::default()
    };
    let idle = SurfaceField {
        roads: &[road(RoadGrade::Rural, 0)],
        ..Default::default()
    };
    for sign in [-1, 1] {
        let p = PointQ::from_raw(0, sign * 1400);
        let wheel = busy.sample(p, base());
        let dry = busy.sample(
            p,
            SurfaceBase {
                moisture: 0,
                ..base()
            },
        );
        let centre = busy.sample(PointQ::ZERO, base());
        let edge = busy.sample(PointQ::from_raw(0, sign * 2400), base());
        assert!(wheel.height_delta_mm + 20 < centre.height_delta_mm);
        assert!(wheel.height_delta_mm + 20 < edge.height_delta_mm);
        assert!(wheel.height_delta_mm < dry.height_delta_mm);
        assert!(
            (50..=80).contains(&(idle.sample(p, base()).height_delta_mm - wheel.height_delta_mm))
        );
        assert!(wheel.height_q().abs_diff(wheel.base_y_q) > 32);
        assert_eq!(wheel.visual_only_height_q().abs_diff(wheel.base_y_q), 32);
    }
    let shoulders: Vec<_> = (-50..50)
        .map(|x| busy.sample(PointQ::from_raw(x * 200, 6000), base()))
        .collect();
    assert!(shoulders.iter().any(|s| s.height_delta_mm >= 100));
    assert!(shoulders.windows(2).any(|s| s[0].coverage != s[1].coverage));
    assert!(shoulders
        .iter()
        .all(|s| s.height_delta_mm.abs() <= MAX_DELTA_MM));
    let far = PointQ::from_raw(0, 10_000);
    assert_eq!(
        busy.sample(far, base()),
        SurfaceField::default().sample(far, base())
    );
}

#[test]
fn protected_ground_and_bridge_decks_are_exact_and_do_not_mask_the_road_below() {
    let bridge = RoadSection::new_bridge(
        "overpass",
        vec![
            RoadPointQ::from_meters(0., 8., -10.).unwrap(),
            RoadPointQ::from_meters(0., 8., 10.).unwrap(),
        ],
        Q(6000),
        Q(800),
        Q(4000),
    );
    let stamp = SurfaceStamp::from_json(&stamp_file(250, 2).to_string()).unwrap();
    let field = SurfaceField {
        roads: &[
            road(RoadGrade::Rural, 255),
            DetailedRoad::new(&bridge, RoadGrade::Commercial, 200).unwrap(),
        ],
        stamps: &[StampPlacement::new(&stamp, PointQ::ZERO, [0., 1.], 0, 0).unwrap()],
        ..Default::default()
    };
    let origin = PointQ::ZERO;
    let below = field.sample(origin, base());
    assert_ne!(below.flags & SurfaceCell::STAMP, 0);
    assert_ne!(below.flags & SurfaceCell::ROAD, 0);
    let deck = SurfaceField { layer: 1, ..field }.sample(origin, base());
    assert_eq!(deck.flags & SurfaceCell::PROTECTED, SurfaceCell::PROTECTED);
    assert_eq!(deck.height_q(), base().y_q);
    for masks in [
        SurfaceMasks {
            doorway: true,
            ..Default::default()
        },
        SurfaceMasks {
            bridge: true,
            ..Default::default()
        },
        SurfaceMasks {
            stairs: true,
            ..Default::default()
        },
        SurfaceMasks {
            water: true,
            ..Default::default()
        },
        SurfaceMasks {
            protected: true,
            ..Default::default()
        },
    ] {
        let c = field.sample(origin, SurfaceBase { masks, ..base() });
        assert_eq!(
            (c.height_q(), c.material, c.coverage),
            (base().y_q, base().material, 0)
        );
        assert!(!c.grass_allowed());
    }
    let water = SurfaceHit {
        y_q: Q(237),
        span_index: 0,
        material: Mat::SOIL,
        owner_id: 1,
        flags: SpanFlags::WATER_CHANNEL,
        clearance_above_q: Q::MAX,
        normal_approx: [0., 1., 0.],
    };
    assert_eq!(field.sample(origin, water.into()).height_q(), water.y_q);
}

#[test]
fn stamp_feathers_arbitrates_rotates_and_never_imports_absolute_heights_or_grass_on_slabs() {
    let stamp = SurfaceStamp::from_json(&stamp_file(120, 22).to_string()).unwrap();
    let low = SurfaceStamp::from_json(&stamp_file(-999, 23).to_string()).unwrap();
    let a = StampPlacement::new(&stamp, PointQ::ZERO, [1., 0.], 2, 0).unwrap();
    let b = StampPlacement::new(&low, PointQ::ZERO, [1., 0.], 1, 0).unwrap();
    let field = SurfaceField {
        stamps: &[a, b],
        ..Default::default()
    };
    let slab = SurfaceBase {
        material: Mat::ASHLAR,
        ..base()
    };
    let c = field.sample(PointQ::ZERO, slab);
    assert_eq!(
        c,
        SurfaceField {
            stamps: &[b, a],
            ..Default::default()
        }
        .sample(PointQ::ZERO, slab)
    );
    assert_eq!(
        (c.height_delta_mm, c.material, c.coverage),
        (120, Mat::ASHLAR, 255)
    );
    assert_eq!(c.height_q(), Q(slab.y_q.0 + 240));
    assert!(!c.grass_allowed());
    assert_eq!(
        SurfaceField {
            stamps: &[b],
            ..Default::default()
        }
        .sample(PointQ::ZERO, slab)
        .height_delta_mm,
        -MAX_DELTA_MM
    );
    let feather = field.sample(PointQ::from_raw(1550, 0), slab);
    assert!((1..255).contains(&feather.coverage));
    for x in [1990, 2100, 12000] {
        let p = PointQ::from_raw(x, 0);
        assert_eq!(
            field.sample(p, slab),
            SurfaceField::default().sample(p, slab)
        );
    }
    let mut file = stamp_file(100, 23);
    let index = 26 * 40 + 20;
    file["coverage"][index] = json!(0);
    file["heightDeltaMm"][index] = json!(0);
    file["semanticMaterialIds"][index] = json!(0);
    let hole = SurfaceStamp::from_json(&file.to_string()).unwrap();
    let rotated = SurfaceField {
        stamps: &[StampPlacement::new(&hole, PointQ::ZERO, [1., 0.], 1, 0).unwrap()],
        ..Default::default()
    };
    assert_eq!(rotated.sample(PointQ::from_raw(650, -50), slab).coverage, 0);
    assert!(rotated.sample(PointQ::from_raw(50, 650), slab).coverage > 0);
    file["scaleSemantic"] = json!("landform_prototype");
    assert!(SurfaceStamp::from_json(&file.to_string()).is_err());
    file["scaleSemantic"] = json!("world_scale");
    file["coverage"] = json!([1]);
    assert!(SurfaceStamp::from_json(&file.to_string()).is_err());
}

#[test]
fn actual_milestone_bed_modifies_only_its_local_footprint() {
    let json = std::fs::read_to_string(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../data/worldgen/stamps/c5_bio_rutted_cobble_verge_milestone.json"
    ))
    .unwrap();
    let stamp = SurfaceStamp::from_json(&json).unwrap();
    assert_eq!(stamp.source_id(), "c5_bio_rutted_cobble_verge_milestone");
    let placement =
        StampPlacement::new(&stamp, PointQ::from_raw(8000, 8000), [1., 0.], 1, 0).unwrap();
    let field = SurfaceField {
        stamps: &[placement],
        ..Default::default()
    };
    let make = |field: &SurfaceField<'_>| {
        SurfacePatch::generate([0, 0], field, |p| {
            Ok(SurfaceBase {
                y_q: Q(p.x_q.0 / 12),
                ..base()
            })
        })
        .unwrap()
    };
    let patch = make(&field);
    let world = make(&SurfaceField::default());
    let mut deformed = 0;
    let mut untouched = 0;
    for z in 0..PATCH_SIDE {
        for x in 0..PATCH_SIDE {
            let original = world.cell(x, z).unwrap();
            let c = patch.cell(x, z).unwrap();
            if c.flags & SurfaceCell::STAMP == 0 {
                untouched += 1;
                assert_eq!(c, original);
            } else if c.height_q() != original.height_q() {
                assert_eq!(c.base_y_q, original.base_y_q);
                assert!(c.height_delta_mm.abs() <= MAX_DELTA_MM);
                deformed += 1;
            }
        }
    }
    assert!(deformed > 50 && untouched > 1000, "{deformed}, {untouched}");
}
