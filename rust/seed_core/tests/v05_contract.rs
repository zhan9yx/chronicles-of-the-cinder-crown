//! WP-050-A verification suite for unified v0.5.0 3D relief spatial contracts.

use seed_core::relief::fixtures::{
    ARCH_CENTER_XZ, BASEMENT_STACK_XZ, BRIDGE_NEG_XZ, BRIDGE_POS_XZ, CRAWLSPACE_XZ,
    HillsideMacroFieldFixture, MultiLayerTestFixture, NON_WALKABLE_CAP_XZ, PROTECTED_FLUME_XZ,
    sample_hydromill_pilot_site_plan,
};
use seed_core::relief::{
    AVATAR_MAX_STEP_Q, BasinTile, BoundaryMode, BuildingBindingSpec, CliffEdgeSpec,
    CliffProfileSpec, ColumnSpans, ColumnTile, DEFAULT_PLAYER_EYE_HEIGHT_Q, DEFAULT_TILE_CELLS,
    FoundationRuleSpec, HARBOR_BRIDGE_NAV_CLEAR_Q, HabitatInstance, HabitatLayer, HabitatTile,
    LegacyTerraceCut, LithologyId, MIN_ARCH_CLEARANCE_Q, MIN_ARCH_ROOF_THICKNESS_Q,
    MIN_PEDESTRIAN_CLEARANCE_Q, MacroField, MeshPacket, PARCEL_QUANT_STEP_Q, PLINTH_EMBED_Q,
    PLINTH_MAX_GAP_Q, PLINTH_REJECT_DEPTH_Q, ParcelSpec, PlinthKind, ProtectedGeometry,
    ProtectedVolume, Q, Q_PER_METER, ReliefError, ReliefMaterialId, ReliefSitePlan,
    SEA_GATE_ARCH_CLEAR_Q, STAIR_LANDING_MIN_Q, STAIR_MAX_FLIGHT_RISE_Q, STAIR_MAX_RISERS,
    STAIR_MAX_SLOPE_DEG, STAIR_RISER_Q, STAIR_TREAD_Q, SolidSpan, SpanFlags, StairFlightSpec,
    StreetEdge, StreetKind, SurfaceMaterialSample, SurfaceQuery, TerrainRevision,
    V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, VOXEL_FINE_Q, ceil_to_step,
    cell_to_tile_and_local, city_pos_to_godot_pos, digest_to_hex, floor_to_step,
    godot_pos_to_city_pos, hex_to_digest, interval_contains, interval_difference,
    interval_intersection, intervals_overlap, meters_to_q, q_to_meters, quantize_step,
    sha256_bytes, tile_local_to_cell, tile_origin_q, world_m_to_cell, world_q_to_cell,
    world_q_to_tile_and_local,
};

#[test]
fn q_constants_exact_representation() {
    assert_eq!(Q_PER_METER, 2_000);
    assert_eq!(meters_to_q(0.0625).unwrap(), VOXEL_FINE_Q);
    assert_eq!(meters_to_q(0.125).unwrap(), PARCEL_QUANT_STEP_Q);
    assert_eq!(meters_to_q(0.1875).unwrap(), STAIR_RISER_Q);
    assert_eq!(meters_to_q(0.375).unwrap(), STAIR_TREAD_Q);
    assert_eq!(meters_to_q(0.30).unwrap(), AVATAR_MAX_STEP_Q);
    assert_eq!(meters_to_q(2.0).unwrap(), STAIR_LANDING_MIN_Q);
    assert_eq!(meters_to_q(3.0).unwrap(), STAIR_MAX_FLIGHT_RISE_Q);
    assert_eq!(meters_to_q(0.025).unwrap(), PLINTH_MAX_GAP_Q);
    assert_eq!(meters_to_q(0.25).unwrap(), PLINTH_EMBED_Q);
    assert_eq!(meters_to_q(10.0).unwrap(), PLINTH_REJECT_DEPTH_Q);
    assert_eq!(meters_to_q(8.5).unwrap(), HARBOR_BRIDGE_NAV_CLEAR_Q);
    assert_eq!(meters_to_q(14.0).unwrap(), SEA_GATE_ARCH_CLEAR_Q);
    assert_eq!(meters_to_q(1.62).unwrap(), DEFAULT_PLAYER_EYE_HEIGHT_Q);

    assert_eq!(Q::from_mm(25).unwrap(), Q(50));
    assert_eq!(Q::from_mm(-25).unwrap(), Q(-50));
    assert_eq!(Q(-1).to_mm_floor(), -1);
    assert_eq!(Q(-2).to_mm_floor(), -1);
    assert_eq!(Q(1).to_mm_floor(), 0);
    assert!((q_to_meters(Q(-375)) - (-0.1875)).abs() < 1e-12);
}

#[test]
fn negative_coordinate_quantization_and_tile_indexing_zero_drift() {
    let cell_1m = Q(2_000);
    let cell_half_m = Q(1_000);

    // Zero off-by-one drift across x = 0 / z = 0:
    // [-1.0 m, 0.0 m) -> cell -1; [0.0 m, 1.0 m) -> cell 0.
    assert_eq!(world_q_to_cell(Q(-2_001), cell_1m).unwrap(), -2);
    assert_eq!(world_q_to_cell(Q(-2_000), cell_1m).unwrap(), -1);
    assert_eq!(world_q_to_cell(Q(-1), cell_1m).unwrap(), -1);
    assert_eq!(world_q_to_cell(Q(0), cell_1m).unwrap(), 0);
    assert_eq!(world_q_to_cell(Q(1), cell_1m).unwrap(), 0);
    assert_eq!(world_q_to_cell(Q(1_999), cell_1m).unwrap(), 0);
    assert_eq!(world_q_to_cell(Q(2_000), cell_1m).unwrap(), 1);

    assert_eq!(world_m_to_cell(-0.001, 1.0).unwrap(), -1);
    assert_eq!(world_m_to_cell(0.0, 1.0).unwrap(), 0);
    assert_eq!(world_m_to_cell(-0.5, 0.5).unwrap(), -1);
    assert_eq!(world_m_to_cell(-0.501, 0.5).unwrap(), -2);

    // Tile/local bijection across negative and positive boundaries.
    for tile_cells in [16u32, 32u32] {
        for cell in -130..=130 {
            let (tile, local) = cell_to_tile_and_local(cell, tile_cells).unwrap();
            assert!(local < tile_cells);
            let roundtrip = tile_local_to_cell(tile, local, tile_cells).unwrap();
            assert_eq!(roundtrip, cell);
        }
    }
    assert_eq!(cell_to_tile_and_local(-1, 32).unwrap(), (-1, 31));
    assert_eq!(cell_to_tile_and_local(-32, 32).unwrap(), (-1, 0));
    assert_eq!(cell_to_tile_and_local(-33, 32).unwrap(), (-2, 31));
    assert_eq!(cell_to_tile_and_local(0, 32).unwrap(), (0, 0));
    assert_eq!(cell_to_tile_and_local(31, 32).unwrap(), (0, 31));
    assert_eq!(cell_to_tile_and_local(32, 32).unwrap(), (1, 0));

    // Direct world_q_to_tile_and_local and tile_origin_q consistency.
    assert_eq!(
        world_q_to_tile_and_local(Q(-1), cell_half_m, 32).unwrap(),
        (-1, 31)
    );
    assert_eq!(tile_origin_q(-1, 32, cell_1m).unwrap(), Q(-64_000));
    assert_eq!(tile_origin_q(0, 32, cell_1m).unwrap(), Q(0));

    // Shift-invariant step quantization across 0 (0.125 m = 250 Q).
    let step = PARCEL_QUANT_STEP_Q;
    for raw in -600..=600 {
        let q = Q(raw);
        let q_snap = quantize_step(q, step).unwrap();
        assert_eq!(q_snap.0.rem_euclid(step.0), 0);
        let shifted = quantize_step(Q(raw + 3 * step.0), step).unwrap();
        assert_eq!(shifted.0, q_snap.0 + 3 * step.0);

        let f = floor_to_step(q, step).unwrap();
        let c = ceil_to_step(q, step).unwrap();
        assert!(f <= q && q <= c);
        assert!(c.0 - f.0 == 0 || c.0 - f.0 == step.0);
    }

    // Overflow & invalid input guards.
    assert!(matches!(
        meters_to_q(f64::NAN),
        Err(ReliefError::NonFiniteCoordinate { .. })
    ));
    assert!(matches!(
        meters_to_q(f64::INFINITY),
        Err(ReliefError::NonFiniteCoordinate { .. })
    ));
    assert!(matches!(
        meters_to_q(1e20),
        Err(ReliefError::CoordinateOverflow)
    ));
    assert!(matches!(
        quantize_step(Q(10), Q(0)),
        Err(ReliefError::InvalidStep { .. })
    ));
    assert!(matches!(
        floor_to_step(Q::MIN, Q(2_000)),
        Err(ReliefError::CoordinateOverflow)
    ));
    assert!(matches!(
        cell_to_tile_and_local(0, 0),
        Err(ReliefError::InvalidTileSize { .. })
    ));

    // City <-> Godot Z-flip involution.
    let city = [-324.0, 34.0, 468.0];
    let godot = city_pos_to_godot_pos(city);
    assert_eq!(godot, [-324.0, 34.0, -468.0]);
    assert_eq!(godot_pos_to_city_pos(godot), city);
}

#[test]
fn half_open_span_invariants_carve_union_and_diff() {
    // Half-open interval math.
    assert!(interval_contains(Q(0), Q(100), Q(0)));
    assert!(interval_contains(Q(0), Q(100), Q(99)));
    assert!(!interval_contains(Q(0), Q(100), Q(100)));
    assert!(!intervals_overlap((Q(0), Q(100)), (Q(100), Q(200))));
    assert!(intervals_overlap((Q(0), Q(101)), (Q(100), Q(200))));
    assert_eq!(
        interval_intersection((Q(10), Q(50)), (Q(30), Q(80))),
        Some((Q(30), Q(50)))
    );
    assert_eq!(
        interval_difference((Q(0), Q(100)), (Q(25), Q(75))),
        vec![(Q(0), Q(25)), (Q(75), Q(100))]
    );

    // Reject empty and inverted spans.
    assert!(matches!(
        SolidSpan::new(Q(100), Q(100), ReliefMaterialId::STONE, 1, SpanFlags::WALKABLE),
        Err(ReliefError::InvalidSpanInterval { .. })
    ));
    assert!(matches!(
        SolidSpan::new(Q(200), Q(100), ReliefMaterialId::STONE, 1, SpanFlags::WALKABLE),
        Err(ReliefError::InvalidSpanInterval { .. })
    ));

    let s1 = SolidSpan::from_meters(0.0, 4.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
        .unwrap();
    let s2 = SolidSpan::from_meters(4.0, 8.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
        .unwrap();
    let s3_diff_mat =
        SolidSpan::from_meters(8.0, 10.0, ReliefMaterialId::ASHLAR, 2, SpanFlags::WALKABLE)
            .unwrap();
    let s_overlap =
        SolidSpan::from_meters(3.5, 6.0, ReliefMaterialId::STONE, 1, SpanFlags::WALKABLE).unwrap();

    // Reject unsorted and overlapping spans.
    assert!(matches!(
        ColumnSpans::from_sorted_validated(vec![s2, s1]),
        Err(ReliefError::UnsortedSpans { .. })
    ));
    assert!(matches!(
        ColumnSpans::from_sorted_validated(vec![s1, s_overlap]),
        Err(ReliefError::OverlappingSpans { .. })
    ));

    // Touching half-open spans are valid; normalize merges only identical attributes.
    let col_raw = ColumnSpans::from_sorted_validated(vec![s1, s2, s3_diff_mat]).unwrap();
    assert_eq!(col_raw.len(), 3);
    assert_eq!(col_raw.clearance_above(0), Q::ZERO); // buried seam

    let col_norm = ColumnSpans::from_sorted_normalized(vec![s1, s2, s3_diff_mat]).unwrap();
    assert_eq!(col_norm.len(), 2);
    assert_eq!(col_norm.spans()[0].lo_q, Q(0));
    assert_eq!(col_norm.spans()[0].hi_q, meters_to_q(8.0).unwrap());
    assert_eq!(col_norm.spans()[1].lo_q, meters_to_q(8.0).unwrap());
    assert_eq!(col_norm.spans()[1].hi_q, meters_to_q(10.0).unwrap());

    // Carving splits a straddling span cleanly.
    let mut carved = col_norm.clone();
    carved
        .carve(meters_to_q(2.0).unwrap(), meters_to_q(6.0).unwrap())
        .unwrap();
    assert_eq!(carved.len(), 3);
    assert_eq!(carved.spans()[0].hi_q, meters_to_q(2.0).unwrap());
    assert_eq!(carved.spans()[1].lo_q, meters_to_q(6.0).unwrap());
    assert_eq!(carved.spans()[1].hi_q, meters_to_q(8.0).unwrap());
    assert_eq!(carved.clearance_above(0), meters_to_q(4.0).unwrap());

    // Protected spans survive carve_unprotected and insert_respecting_protected.
    let protected_flume = SolidSpan::from_meters(
        2.0,
        5.0,
        ReliefMaterialId::WATER_CHANNEL_STONE,
        99,
        SpanFlags::WALKABLE | SpanFlags::PROTECTED | SpanFlags::WATER_CHANNEL,
    )
    .unwrap();
    let mut col_prot = ColumnSpans::from_sorted_validated(vec![
        SolidSpan::from_meters(0.0, 2.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
            .unwrap(),
        protected_flume,
        SolidSpan::from_meters(5.0, 9.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
            .unwrap(),
    ])
    .unwrap();

    col_prot
        .carve_unprotected(meters_to_q(1.0).unwrap(), meters_to_q(7.0).unwrap())
        .unwrap();
    assert_eq!(col_prot.len(), 3);
    assert_eq!(col_prot.spans()[0].hi_q, meters_to_q(1.0).unwrap());
    assert_eq!(col_prot.spans()[1], protected_flume);
    assert_eq!(col_prot.spans()[2].lo_q, meters_to_q(7.0).unwrap());

    let fill_attempt = SolidSpan::from_meters(
        0.5,
        8.0,
        ReliefMaterialId::BASALT,
        7,
        SpanFlags::WALKABLE,
    )
    .unwrap();
    col_prot.insert_respecting_protected(fill_attempt).unwrap();
    assert!(col_prot.spans().contains(&protected_flume));

    // Union and exposed_face_intervals (interval diff for mesher).
    let a = ColumnSpans::single(
        SolidSpan::from_meters(0.0, 10.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
            .unwrap(),
    )
    .unwrap();
    let b = ColumnSpans::from_sorted_validated(vec![
        SolidSpan::from_meters(0.0, 4.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
            .unwrap(),
        SolidSpan::from_meters(7.0, 12.0, ReliefMaterialId::BRIDGE_MASONRY, 3, SpanFlags::WALKABLE)
            .unwrap(),
    ])
    .unwrap();
    let exposed = a.exposed_face_intervals(&b);
    assert_eq!(exposed.len(), 1);
    assert_eq!(exposed[0].lo_q, meters_to_q(4.0).unwrap());
    assert_eq!(exposed[0].hi_q, meters_to_q(7.0).unwrap());

    let u1 = a.union(&ColumnSpans::single(s3_diff_mat).unwrap());
    let u2 = ColumnSpans::single(s3_diff_mat).unwrap().union(&a);
    assert_eq!(u1.spans().len(), 2);
    // Overlapping [8, 10) has different attributes, so second argument takes deterministic precedence.
    assert_eq!(u1.spans()[1].material, ReliefMaterialId::ASHLAR);
    assert_eq!(u2.spans()[0].material, ReliefMaterialId::LIMESTONE);
    assert_eq!(u2.spans()[0].hi_q, meters_to_q(10.0).unwrap());
}

#[test]
fn multilayer_surface_query_arch_bridge_basement_clearance_and_zero_snap_up() {
    let fixture = MultiLayerTestFixture::build();
    let q: &dyn SurfaceQuery = &fixture.world;

    // 1. Stone bridge straddling x = 0 (both negative and positive X columns).
    for &[bx, bz] in &[BRIDGE_NEG_XZ, BRIDGE_POS_XZ] {
        let spans = q.spans_at(bx, bz);
        assert_eq!(spans.len(), 2);
        assert_eq!(spans[0].hi_q, meters_to_q(2.0).unwrap());
        assert_eq!(spans[1].lo_q, meters_to_q(7.0).unwrap());
        assert_eq!(spans[1].hi_q, meters_to_q(8.25).unwrap());

        // Standing under bridge at ravine floor (y = 2.0 m) or jumping beneath deck (y = 6.9 m):
        // MUST NEVER snap up to bridge deck at 8.25 m!
        for query_y in [2.0, 2.5, 4.0, 6.9] {
            let hit = q
                .support_below(bx, query_y, bz, 6.0, 2.0)
                .expect("should find ravine floor below bridge");
            assert_eq!(hit.y_q, meters_to_q(2.0).unwrap());
            assert_eq!(hit.span_index, 0);
            assert!(!hit.is_bridge_deck());
            assert_eq!(hit.clearance_above_q, meters_to_q(5.0).unwrap());
            assert_eq!(hit.ceiling_q(), Some(meters_to_q(7.0).unwrap()));
        }

        // Embedded inside solid bridge deck [7.0, 8.25) -> None (never snaps up or tunnels).
        assert!(q.support_below(bx, 7.5, bz, 10.0, 2.0).is_none());

        // Standing on top of bridge deck (y = 8.25 m or stepping from 9.5 m) -> hits deck!
        let deck_hit = q
            .support_below(bx, 8.25, bz, 2.0, 2.0)
            .expect("should find bridge deck");
        assert_eq!(deck_hit.y_q, meters_to_q(8.25).unwrap());
        assert_eq!(deck_hit.span_index, 1);
        assert!(deck_hit.is_bridge_deck());
        assert_eq!(deck_hit.clearance_above_q, Q::MAX);
        assert_eq!(deck_hit.ceiling_q(), None);

        // highest_walkable returns the top bridge deck.
        let top = q.highest_walkable(bx, bz).expect("highest walkable");
        assert_eq!(top.y_q, meters_to_q(8.25).unwrap());
        assert_eq!(top.span_index, 1);
    }

    // 2. Natural rock arch in negative XZ quadrant: floor 0.0 m, air 4.0 m, roof 6.5 m.
    let [ax, az] = ARCH_CENTER_XZ;
    let under_arch = q
        .support_below(ax, 1.8, az, 3.0, 2.0)
        .expect("walkable arch floor");
    assert_eq!(under_arch.y_q, meters_to_q(0.0).unwrap());
    assert_eq!(under_arch.span_index, 0);
    assert!(under_arch.clearance_above_q >= MIN_ARCH_CLEARANCE_Q);
    let arch_spans = q.spans_at(ax, az);
    assert!(arch_spans[1].thickness_q() >= MIN_ARCH_ROOF_THICKNESS_Q);

    let on_arch = q
        .support_below(ax, 6.5, az, 1.0, 2.0)
        .expect("walkable arch roof");
    assert_eq!(on_arch.y_q, meters_to_q(6.5).unwrap());
    assert_eq!(on_arch.span_index, 1);
    assert!(SpanFlags::has(on_arch.flags, SpanFlags::OVERHANG_ROOF));

    // 3. 3-Layer basement (-3.5 m) + ground terrace (0.5 m) + upper overpass (6.0 m).
    let [sx, sz] = BASEMENT_STACK_XZ;
    let b_hit = q
        .support_below(sx, -1.5, sz, 3.0, 2.0)
        .expect("basement floor");
    assert_eq!(b_hit.y_q, meters_to_q(-3.5).unwrap());
    assert_eq!(b_hit.span_index, 0);
    assert!(b_hit.is_basement());
    assert_eq!(b_hit.clearance_above_q, meters_to_q(3.5).unwrap());

    let g_hit = q
        .support_below(sx, 2.5, sz, 3.0, 2.0)
        .expect("ground terrace");
    assert_eq!(g_hit.y_q, meters_to_q(0.5).unwrap());
    assert_eq!(g_hit.span_index, 1);
    assert_eq!(g_hit.clearance_above_q, meters_to_q(4.5).unwrap());

    let o_hit = q
        .support_below(sx, 6.5, sz, 2.0, 2.0)
        .expect("upper overpass");
    assert_eq!(o_hit.y_q, meters_to_q(6.0).unwrap());
    assert_eq!(o_hit.span_index, 2);
    assert!(o_hit.is_bridge_deck());
    assert_eq!(o_hit.clearance_above_q, Q::MAX);

    // Independent stable_span_id across all 3 layers.
    let stack_spans = q.spans_at(sx, sz);
    let id0 = stack_spans[0].stable_span_id(3, -7, 0);
    let id1 = stack_spans[1].stable_span_id(3, -7, 1);
    let id2 = stack_spans[2].stable_span_id(3, -7, 2);
    assert_ne!(id0, id1);
    assert_ne!(id1, id2);
    assert_ne!(id0, id2);

    // 4. Low-clearance crawlspace (1.2 m headroom < 2.0 m required): must reject & NEVER snap up!
    let [cx, cz] = CRAWLSPACE_XZ;
    assert!(q.support_below(cx, 1.2, cz, 2.0, 2.0).is_none());
    let crawl_ok = q
        .support_below(cx, 1.2, cz, 2.0, 1.0)
        .expect("crawlspace allows 1.0 m clearance");
    assert_eq!(crawl_ok.y_q, meters_to_q(1.0).unwrap());
    assert_eq!(crawl_ok.span_index, 0);
    let roof_ok = q
        .support_below(cx, 4.0, cz, 1.0, 2.0)
        .expect("roof above crawlspace");
    assert_eq!(roof_ok.y_q, meters_to_q(4.0).unwrap());

    // 5. Non-walkable slab above walkable basement: never tunnel through solid rock!
    let [nx, nz] = NON_WALKABLE_CAP_XZ;
    assert!(q.support_below(nx, 1.5, nz, 10.0, 2.0).is_none());
    let under_non_walkable = q
        .support_below(nx, -2.0, nz, 3.0, 2.0)
        .expect("inside basement below non-walkable slab");
    assert_eq!(under_non_walkable.y_q, meters_to_q(-3.5).unwrap());
    let hw = q
        .highest_walkable(nx, nz)
        .expect("highest walkable skips non-walkable slab");
    assert_eq!(hw.y_q, meters_to_q(-3.5).unwrap());

    // 6. Protected volume & protected span containment.
    let [px, pz] = PROTECTED_FLUME_XZ;
    assert!(q.is_protected(px, 4.0, pz)); // inside AABB [2.0, 6.5]
    assert!(q.is_protected(-10.4, 2.5, pz)); // inside 0.5 m clearance halo
    assert!(q.is_protected(px, 6.9, pz)); // inside vertical 0.5 m clearance halo
    assert!(!q.is_protected(-10.6, 4.0, pz)); // outside clearance halo
    assert!(!q.is_protected(px, 7.2, pz)); // above vertical clearance halo
    assert!(q.is_protected(px, 1.0, pz)); // inside protected flume solid span
    assert!(!q.is_protected(ax, 2.0, az)); // arch air is unprotected

    // 7. Quantized convenience adapter matches meter query.
    let hit_q = q
        .support_below_q(
            meters_to_q(sx).unwrap(),
            meters_to_q(-1.5).unwrap(),
            meters_to_q(sz).unwrap(),
            meters_to_q(3.0).unwrap(),
            MIN_PEDESTRIAN_CLEARANCE_Q,
        )
        .expect("quantized query matches");
    assert_eq!(hit_q.y_q, b_hit.y_q);

    // 8. Mesher single-tile fixture validates and provides multi-layer columns for 050-J.
    fixture.mesher_tile.validate().unwrap();
    assert_eq!(fixture.mesher_tile.spans_at(8.5, 14.5).len(), 2); // carved arch
    assert_eq!(fixture.mesher_tile.spans_at(18.5, 5.5).len(), 2); // stone bridge
    assert_eq!(fixture.mesher_tile.spans_at(22.5, 24.5).len(), 2); // carved basement
    assert!(fixture.mesher_tile.is_protected(3.5, 11.5, 25.5)); // protected flume
}

#[test]
fn sha256_fips_vectors_and_digest_invariance() {
    // Official NIST FIPS 180-4 SHA-256 test vectors.
    assert_eq!(
        digest_to_hex(&sha256_bytes(b"")),
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
    assert_eq!(
        digest_to_hex(&sha256_bytes(b"abc")),
        "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    assert_eq!(
        digest_to_hex(&sha256_bytes(
            b"abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"
        )),
        "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"
    );

    let parsed =
        hex_to_digest("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad").unwrap();
    assert_eq!(parsed, sha256_bytes(b"abc"));
    assert!(matches!(
        hex_to_digest("deadbeef"),
        Err(ReliefError::InvalidHexDigest { .. })
    ));

    // TerrainRevision JSON round-trip (Section 7.2 camelCase hex digest AND byte-array input).
    let plan = sample_hydromill_pilot_site_plan();
    let rev = plan.make_revision(0, 1);
    assert!(rev.is_v05());
    let rev_json = serde_json::to_string(&rev).unwrap();
    assert!(rev_json.contains("\"generatorVersion\":5"));
    assert!(rev_json.contains("\"sitePlanVersion\":2"));
    assert!(rev_json.contains(&rev.plan_digest_hex()));
    let rev_back: TerrainRevision = serde_json::from_str(&rev_json).unwrap();
    assert_eq!(rev, rev_back);
    assert_eq!(rev.canonical_digest(), rev_back.canonical_digest());

    // ReliefSitePlan order-invariant SHA-256 digest (permuting collections produces exact same hash).
    let mut permuted = plan.clone();
    permuted.protected_volumes.reverse();
    permuted.road_graph.nodes.reverse();
    assert_eq!(plan.canonical_digest(), permuted.canonical_digest());

    // ColumnTile insertion-order invariance.
    let span_a =
        SolidSpan::from_meters(0.0, 3.0, ReliefMaterialId::LIMESTONE, 1, SpanFlags::WALKABLE)
            .unwrap();
    let span_b =
        SolidSpan::from_meters(0.0, 5.0, ReliefMaterialId::BASALT, 2, SpanFlags::WALKABLE).unwrap();
    let mut tile1 = ColumnTile::new(-1, -1, DEFAULT_TILE_CELLS, 1.0, 0, rev).unwrap();
    tile1.set_column(0, 0, ColumnSpans::single(span_a).unwrap()).unwrap();
    tile1.set_column(31, 31, ColumnSpans::single(span_b).unwrap()).unwrap();

    let mut tile2 = ColumnTile::new(-1, -1, DEFAULT_TILE_CELLS, 1.0, 0, rev).unwrap();
    tile2.set_column(31, 31, ColumnSpans::single(span_b).unwrap()).unwrap();
    tile2.set_column(0, 0, ColumnSpans::single(span_a).unwrap()).unwrap();
    assert_eq!(tile1.canonical_digest(), tile2.canonical_digest());

    // MeshPacket digest invariance (including -0.0 vs +0.0) and tamper detection.
    let mut mesh_pos = MeshPacket {
        positions: vec![[0.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0]],
        normals: vec![[0.0, 1.0, 0.0]; 3],
        uvs: vec![[0.0, 0.0], [1.0, 0.0], [0.0, 1.0]],
        colors: vec![[1.0, 1.0, 1.0, 1.0]; 3],
        custom0: vec![[0.0, 0.0, 0.0, 1.0]; 3],
        custom1: vec![[1.0, 0.0, 0.0, 0.0]; 3],
        indices: vec![0, 1, 2],
        collider_tris: vec![[0.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0]],
        revision: rev,
        lod: 0,
        tile_coords: [-1, -2],
        digest: [0u8; 32],
    };
    mesh_pos.seal();
    mesh_pos.validate_geometry().unwrap();
    mesh_pos.verify_digest().unwrap();

    let mut mesh_neg_zero = mesh_pos.clone();
    mesh_neg_zero.positions[0] = [-0.0, -0.0, -0.0];
    mesh_neg_zero.seal();
    assert_eq!(mesh_pos.digest, mesh_neg_zero.digest);

    // Tampering flips digest verification.
    let mut tampered = mesh_pos.clone();
    tampered.positions[1][0] = 1.001;
    assert!(matches!(
        tampered.verify_digest(),
        Err(ReliefError::DigestMismatch { .. })
    ));

    // Geometry validation rejects mismatched attribute lengths and bad index bounds.
    let mut bad_mesh = mesh_pos.clone();
    bad_mesh.indices.push(99);
    assert!(matches!(
        bad_mesh.validate_geometry(),
        Err(ReliefError::InvalidMeshGeometry { .. })
    ));
}

#[test]
fn section8_relief_site_plan_json_roundtrip_and_validation() {
    // 1. Minimal verbatim Section 8 skeleton JSON parses cleanly.
    let minimal_json = r#"{
      "schemaVersion": 2,
      "generatorVersion": 5,
      "coordinateSpace": "godot_world_m",
      "basePlan": "res://data/capital_site_plan.json",
      "regionId": "hydromill_mountain_pilot",
      "boundsXZ": [-460, -610, -200, -330],
      "legacyTerraceCuts": [],
      "protectedVolumes": [],
      "ridgeSplines": [],
      "watershedOutlets": [],
      "cliffEdges": [],
      "roadGraph": {
        "nodes": [],
        "edges": []
      },
      "parcels": [],
      "buildingBindings": [],
      "viewCorridors": [],
      "habitatZones": []
    }"#;
    let minimal = ReliefSitePlan::from_json_str(minimal_json).unwrap();
    assert_eq!(minimal.schema_version, V05_SITE_PLAN_VERSION);
    assert_eq!(minimal.generator_version, V05_GENERATOR_VERSION);
    assert_eq!(minimal.region_id, "hydromill_mountain_pilot");

    // 2. Full fixture JSON round-trip preserves exact equality and digest.
    let plan = sample_hydromill_pilot_site_plan();
    let encoded = plan.to_json_string().unwrap();
    let decoded = ReliefSitePlan::from_json_str(&encoded).unwrap();
    assert_eq!(plan, decoded);
    assert_eq!(plan.canonical_digest(), decoded.canonical_digest());

    // 3. Shorthand presets for topProfile/toeProfile/foundationRule and raw box geometry parse cleanly.
    let shorthand_json = r#"{
      "schemaVersion": 2,
      "generatorVersion": 5,
      "coordinateSpace": "godot_world_m",
      "basePlan": "res://data/capital_site_plan.json",
      "regionId": "hydromill_mountain_pilot",
      "boundsXZ": [-460, -610, -200, -330],
      "legacyTerraceCuts": [
        {
          "terraceId": "t_mill",
          "polygonXZ": [[-400, -550], [-300, -550], [-300, -450], [-400, -450]],
          "replacementOwner": "relief_v05"
        }
      ],
      "protectedVolumes": [
        {
          "id": "pv_wheel",
          "kind": "wheel_sweep",
          "geometry": [-330, -525, -322, -503],
          "minY": 29.5,
          "maxY": 39.5,
          "clearanceM": 1.0,
          "locked": true
        }
      ],
      "cliffEdges": [
        {
          "id": "cliff_s1",
          "polylineXZ": [[-440, -420], [-360, -415]],
          "mode": "natural_cliff",
          "topProfile": "sharp_rim",
          "toeProfile": 4.0,
          "material": "coastal_limestone"
        }
      ],
      "parcels": [
        {
          "id": "p_01",
          "polygonXZ": [[-290, -520], [-278, -520], [-278, -506], [-290, -506]],
          "tier": 2,
          "heightRangeM": [34.0, 40.0],
          "frontageEdge": 0,
          "foundationRule": "semi_basement"
        }
      ]
    }"#;
    let parsed_short = ReliefSitePlan::from_json_str(shorthand_json).unwrap();
    assert_eq!(parsed_short.cliff_edges[0].material_id(), ReliefMaterialId::LIMESTONE);
    assert_eq!(parsed_short.cliff_edges[0].toe_profile.elevation_m, Some(4.0));
    assert_eq!(parsed_short.parcels[0].foundation_rule.max_depth_m, 5.0);
    assert!(parsed_short.is_point_protected(-326.0, 34.5, -520.0));

    // 4. Validation rejections: duplicate IDs, self-intersecting bowtie polygon, bad coordinate space.
    let mut dup = plan.clone();
    dup.protected_volumes.push(dup.protected_volumes[0].clone());
    assert!(matches!(
        dup.validate(),
        Err(ReliefError::DuplicateId { .. })
    ));

    let mut bowtie = plan.clone();
    bowtie.parcels.push(ParcelSpec {
        id: "bad_bowtie".to_string(),
        polygon_xz: vec![[0.0, 0.0], [10.0, 10.0], [10.0, 0.0], [0.0, 10.0]],
        tier: 2,
        height_range_m: [34.0, 40.0],
        frontage_edge: 0,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.0,
        min_side_gap_m: 1.0,
        block_id: None,
    });
    assert!(matches!(
        bowtie.validate(),
        Err(ReliefError::InvalidPolygon { .. })
    ));

    let mut bad_space = plan.clone();
    bad_space.coordinate_space = "city_local_m".to_string();
    assert!(matches!(
        bad_space.validate(),
        Err(ReliefError::InvalidSitePlan { .. })
    ));

    let mut bad_binding = plan.clone();
    bad_binding.building_bindings.push(BuildingBindingSpec {
        placement_id: "orphan_house".to_string(),
        entry_id: "c6_homeland_human_postroad_stable".to_string(),
        parcel_id: "nonexistent_parcel".to_string(),
        entrance_socket: "front_door".to_string(),
        rotation_deg: 0.0,
        locked: false,
        footprint_xz_m: None,
    });
    assert!(matches!(
        bad_binding.validate(),
        Err(ReliefError::InvalidSitePlan { .. })
    ));

    // Confirm LegacyTerraceCut / CliffEdgeSpec / ProtectedGeometry variants construct cleanly.
    let poly_vol = ProtectedVolume {
        id: "poly_check".to_string(),
        kind: "landmark".to_string(),
        geometry: ProtectedGeometry::polygon(vec![
            [0.0, 0.0],
            [10.0, 0.0],
            [10.0, 10.0],
            [0.0, 10.0],
        ]),
        min_y: 0.0,
        max_y: 10.0,
        clearance_m: 1.0,
        locked: true,
    };
    assert!(poly_vol.contains_point(5.0, 5.0, 5.0));
    assert!(poly_vol.contains_point(-0.8, 5.0, 5.0));
    assert!(!poly_vol.contains_point(-1.2, 5.0, 5.0));

    let _ = LegacyTerraceCut {
        terrace_id: "t".to_string(),
        polygon_xz: vec![[0.0, 0.0], [1.0, 0.0], [0.0, 1.0]],
        replacement_owner: "o".to_string(),
        remove_collision: true,
        remove_scatter: true,
    };
    let _ = CliffEdgeSpec {
        id: "c".to_string(),
        polyline_xz: vec![[0.0, 0.0], [5.0, 0.0]],
        mode: BoundaryMode::RetainingWall,
        top_profile: CliffProfileSpec::default(),
        toe_profile: CliffProfileSpec::default(),
        material: "retaining_masonry".to_string(),
    };
}

#[test]
fn wave1_and_wave2_shared_contracts_sanity() {
    // StairFlightSpec hard contract.
    let flight = StairFlightSpec::standard(STAIR_MAX_RISERS).unwrap();
    assert_eq!(flight.total_rise_q(), STAIR_MAX_FLIGHT_RISE_Q);
    assert!(flight.slope_deg() <= STAIR_MAX_SLOPE_DEG);
    assert!(matches!(
        StairFlightSpec::standard(17),
        Err(ReliefError::InvalidStairFlight { .. })
    ));
    assert!(matches!(
        StairFlightSpec::standard(0),
        Err(ReliefError::InvalidStairFlight { .. })
    ));

    // StreetKind classification and grade math (Market -> Hydro-Mill example from Section 4.4).
    let (horiz, dy, grade) = StreetEdge::compute_grade(
        [
            meters_to_q(-180.0).unwrap(),
            meters_to_q(12.0).unwrap(),
            meters_to_q(-370.0).unwrap(),
        ],
        [
            meters_to_q(-270.0).unwrap(),
            meters_to_q(34.0).unwrap(),
            meters_to_q(-460.0).unwrap(),
        ],
    );
    assert!((horiz - 127.27922).abs() < 0.01);
    assert!((dy - 22.0).abs() < 1e-6);
    assert!((grade - 0.17285).abs() < 0.001);
    assert_eq!(StreetKind::classify_by_grade(grade, false), StreetKind::StairStreet);
    assert!(!StreetKind::StairStreet.allows_cart());
    assert!(StreetKind::NormalStreet.allows_cart());
    assert!(StreetKind::SteepStreet.allows_cart());
    assert!(StreetKind::SwitchbackBridge.allows_cart());

    // PlinthKind thresholds (Section 4.3).
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(0.4).unwrap(), false), PlinthKind::LowPlinth);
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(1.5).unwrap(), false), PlinthKind::MasonrySkirt);
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(3.5).unwrap(), false), PlinthKind::SemiBasement);
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(8.0).unwrap(), false), PlinthKind::VaultedPiers);
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(11.0).unwrap(), false), PlinthKind::Rejected);
    assert_eq!(PlinthKind::classify_depth_q(meters_to_q(11.0).unwrap(), true), PlinthKind::VaultedPiers);

    // SurfaceMaterialSample normalization and validation.
    let mut mat = SurfaceMaterialSample {
        lithology: LithologyId::Basalt,
        wetness: 0.35,
        macro_slope_rad: 0.9,
        soil_depth_m: 0.15,
        exposure: 0.7,
        curvature: 0.2,
        strata_phase: 0.5,
        weights: [2.0, 1.0, 1.0, 0.0],
        custom0: [1.0, 0.35, 0.9, 0.15],
        custom1: [0.5, 0.25, 0.25, 0.0],
    };
    assert!(!mat.is_valid());
    mat.normalize_weights();
    assert!(mat.is_valid());
    assert!((mat.weights[0] - 0.5).abs() < 1e-6);

    // HabitatLayer independent hash salts and canonical tile sorting.
    let layers = [
        HabitatLayer::CanopyTree,
        HabitatLayer::Sapling,
        HabitatLayer::Shrub,
        HabitatLayer::GrassClump,
        HabitatLayer::Boulder,
        HabitatLayer::Wildflower,
    ];
    let mut salts: Vec<u64> = layers.iter().map(|l| l.channel_salt()).collect();
    salts.sort();
    salts.dedup();
    assert_eq!(salts.len(), 6);

    let mut hab = HabitatTile {
        tile_x: -1,
        tile_z: -2,
        tile_size_m: 32.0,
        revision: TerrainRevision::default(),
        instances: vec![
            HabitatInstance {
                instance_id: 20,
                layer: HabitatLayer::Shrub,
                entry_id: "shrub_a".to_string(),
                position_q: [Q(0), Q(0), Q(0)],
                span_id: 1,
                yaw_rad: 0.0,
                scale: 1.0,
                ground_slope_rad: 0.1,
                soil_depth_m: 0.5,
            },
            HabitatInstance {
                instance_id: 10,
                layer: HabitatLayer::CanopyTree,
                entry_id: "pine_a".to_string(),
                position_q: [Q(0), Q(0), Q(0)],
                span_id: 1,
                yaw_rad: 0.5,
                scale: 1.1,
                ground_slope_rad: 0.1,
                soil_depth_m: 0.8,
            },
        ],
    };
    hab.sort_canonical();
    assert_eq!(hab.instances[0].layer, HabitatLayer::CanopyTree);

    // BasinTile and HillsideMacroFieldFixture.
    let basin = BasinTile::new(-1, -1, 16, 16, 8.0).unwrap();
    assert_eq!(basin.cell_at(0, 0).unwrap().flow_dir, 255);
    assert!(basin.cell_at(16, 0).is_none());

    let macro_field = HillsideMacroFieldFixture::default();
    let south = macro_field.sample_macro(-320.0, -380.0);
    let north = macro_field.sample_macro(-320.0, -520.0);
    assert!(north.elevation > south.elevation + 20.0);
    assert_eq!(LithologyId::from_u8(LithologyId::Basalt.as_u8()), Some(LithologyId::Basalt));
    assert_eq!(ReliefMaterialId::LIMESTONE.base_semantic_id(), ReliefMaterialId::STONE.0);
}
