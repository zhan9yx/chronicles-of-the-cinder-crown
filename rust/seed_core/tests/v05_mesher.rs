//! WP-050-J comprehensive verification suite for multi-span greedy meshing,
//! single-source-of-truth collision, 4-corner contact AO, semantic material packing,
//! and cross-LOD border stitching.

use seed_core::relief::fixtures::{
    ARCH_CENTER_XZ, BRIDGE_NEG_XZ, BRIDGE_POS_XZ, MultiLayerTestFixture,
    OWNER_NATURAL_ARCH, OWNER_NATURAL_TERRAIN, OWNER_STONE_BRIDGE, single_tile_mesher_fixture,
};
use seed_core::relief::mesher::{
    MesherOptions, NeighborColumns, downsample_column_tile, mesh_tile, mesh_tile_with_options,
    pack_surface_material_channels,
};
use seed_core::relief::stitch::{
    TileEdge, generate_border_skirt_strips, stitch_lod_border, stitch_lod_border_with_report,
};
use seed_core::relief::{
    ColumnSpans, ColumnTile, DEFAULT_TILE_CELLS, LithologyId, MeshPacket, ReliefMaterialId,
    SolidSpan, SpanFlags, SurfaceMaterialSample, TerrainRevision,
};

// ---------------------------------------------------------------------------
// Geometry & Raycast Verification Helpers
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

fn tri_area(a: [f32; 3], b: [f32; 3], c: [f32; 3]) -> f32 {
    let cr = cross3(sub3(b, a), sub3(c, a));
    0.5 * (cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]).sqrt()
}

/// Verify Godot 4 CW front-face winding (`dot((v2 - v0) x (v1 - v0), normal) > 0`) and non-zero area
/// for every visual triangle in `pkt`.
fn assert_valid_cw_winding_and_non_degenerate(pkt: &MeshPacket) {
    pkt.validate_geometry()
        .expect("MeshPacket geometry must validate");
    pkt.verify_digest()
        .expect("MeshPacket SHA-256 digest must verify");

    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let p0 = pkt.positions[tri[0] as usize];
        let p1 = pkt.positions[tri[1] as usize];
        let p2 = pkt.positions[tri[2] as usize];
        let n0 = pkt.normals[tri[0] as usize];
        let cw_n = cross3(sub3(p2, p0), sub3(p1, p0));
        let len_sq = dot3(cw_n, cw_n);
        assert!(
            len_sq > 1e-10,
            "triangle {ti} is degenerate: {p0:?}, {p1:?}, {p2:?}"
        );
        let align = dot3(cw_n, n0);
        assert!(
            align > 0.0,
            "triangle {ti} violates Godot CW front-face winding: align={align}, n={n0:?}, cw_n={cw_n:?}"
        );
    }
}

/// Intersect a vertical line at `(x, z)` with a horizontal/sloped triangle `[a, b, c]`.
/// Returns `Some((y, ny_sign))` where `ny_sign > 0` for upward-facing (`+Y`) and `< 0` for underside (`-Y`).
fn intersect_vertical_tri(x: f32, z: f32, a: [f32; 3], b: [f32; 3], c: [f32; 3]) -> Option<(f32, f32)> {
    // 2D barycentric test in XZ.
    let v0x = b[0] - a[0];
    let v0z = b[2] - a[2];
    let v1x = c[0] - a[0];
    let v1z = c[2] - a[2];
    let denom = v0x * v1z - v1x * v0z;
    if denom.abs() <= 1e-8 {
        return None; // vertical wall triangle
    }
    let px = x - a[0];
    let pz = z - a[2];
    let u = (px * v1z - v1x * pz) / denom;
    let v = (v0x * pz - px * v0z) / denom;
    let w = 1.0 - u - v;
    let eps = -1e-5;
    if u >= eps && v >= eps && w >= eps {
        let y = w * a[1] + u * b[1] + v * c[1];
        // CW outward normal Y component: `(c - a) x (b - a)`
        let cw_n = cross3(sub3(c, a), sub3(b, a));
        Some((y, cw_n[1]))
    } else {
        None
    }
}

/// Deduplicate co-located hits on shared triangle diagonals (same `(y, is_top)` within `1e-4 m`).
fn dedup_ray_hits(mut hits: Vec<(f32, bool)>) -> Vec<(f32, bool)> {
    hits.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
    let mut out: Vec<(f32, bool)> = Vec::with_capacity(hits.len());
    for h in hits {
        if let Some(last) = out.last() {
            if last.1 == h.1 && (last.0 - h.0).abs() <= 1e-4 {
                continue;
            }
        }
        out.push(h);
    }
    out
}

/// Collect all distinct `(y, is_top_face)` vertical ray hits on `collider_tris` at `(x, z)`.
fn raycast_collider_y(pkt: &MeshPacket, x: f32, z: f32) -> Vec<(f32, bool)> {
    let mut hits = Vec::new();
    for tri in pkt.collider_tris.chunks_exact(3) {
        if let Some((y, ny)) = intersect_vertical_tri(x, z, tri[0], tri[1], tri[2]) {
            hits.push((y, ny > 0.0));
        }
    }
    dedup_ray_hits(hits)
}

/// Collect all distinct `(y, is_top_face)` vertical ray hits on visual triangles at `(x, z)`.
fn raycast_visual_y(pkt: &MeshPacket, x: f32, z: f32) -> Vec<(f32, bool)> {
    let mut hits = Vec::new();
    for tri in pkt.indices.chunks_exact(3) {
        let a = pkt.positions[tri[0] as usize];
        let b = pkt.positions[tri[1] as usize];
        let c = pkt.positions[tri[2] as usize];
        if let Some((y, ny)) = intersect_vertical_tri(x, z, a, b, c) {
            hits.push((y, ny > 0.0));
        }
    }
    dedup_ray_hits(hits)
}

/// Compute total surface area bucketed by the 6 axial directions `[+Y, -Y, -X, +X, -Z, +Z]`.
fn axial_areas(pkt: &MeshPacket) -> [f64; 6] {
    let mut areas = [0.0f64; 6];
    for tri in pkt.indices.chunks_exact(3) {
        let a = pkt.positions[tri[0] as usize];
        let b = pkt.positions[tri[1] as usize];
        let c = pkt.positions[tri[2] as usize];
        let n = pkt.normals[tri[0] as usize];
        let area = f64::from(tri_area(a, b, c));
        if n[1] > 0.5 {
            areas[0] += area;
        } else if n[1] < -0.5 {
            areas[1] += area;
        } else if n[0] < -0.5 {
            areas[2] += area;
        } else if n[0] > 0.5 {
            areas[3] += area;
        } else if n[2] < -0.5 {
            areas[4] += area;
        } else if n[2] > 0.5 {
            areas[5] += area;
        }
    }
    areas
}

fn mesh_aabb(pkt: &MeshPacket) -> ([f32; 3], [f32; 3]) {
    let mut min = [f32::INFINITY; 3];
    let mut max = [f32::NEG_INFINITY; 3];
    for p in &pkt.positions {
        for axis in 0..3 {
            min[axis] = min[axis].min(p[axis]);
            max[axis] = max[axis].max(p[axis]);
        }
    }
    (min, max)
}

// ---------------------------------------------------------------------------
// 1. Multi-Span Arch, Bridge, Basement & Flume Face Emission
// ---------------------------------------------------------------------------

#[test]
fn single_tile_mesher_fixture_emits_undersides_arch_pillars_and_open_passages() {
    let fixture = MultiLayerTestFixture::build();
    let tile = &fixture.mesher_tile;
    let (pkt, stats) = mesh_tile_with_options(
        tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions::default(),
    );

    assert_valid_cw_winding_and_non_degenerate(&pkt);
    assert!(stats.raw_bottom_faces > 0, "must detect underside faces");
    assert!(stats.merged_bottom_quads > 0, "must emit underside quads");
    assert_eq!(stats.visual_triangles, stats.collider_triangles);

    // 1. Verify natural rock arch at lx in 6..12, lz in 12..18:
    //    floor at y=2.0, open air [2.0, 5.5) (3.5 m >= 3.0 m), ceiling at y=5.5, roof at y=8.0.
    let arch_visual = raycast_visual_y(&pkt, 8.5, 14.5);
    assert_eq!(arch_visual.len(), 3, "arch column should hit floor(+Y), ceiling(-Y), roof(+Y)");
    assert!((arch_visual[0].0 - 2.0).abs() < 1e-4 && arch_visual[0].1);
    assert!((arch_visual[1].0 - 5.5).abs() < 1e-4 && !arch_visual[1].1);
    assert!((arch_visual[2].0 - 8.0).abs() < 1e-4 && arch_visual[2].1);

    let arch_collider = raycast_collider_y(&pkt, 8.5, 14.5);
    assert_eq!(arch_collider.len(), 3);
    let arch_clearance = arch_collider[1].0 - arch_collider[0].0;
    assert!(
        arch_clearance >= 3.0,
        "arch underside clearance must be >= 3.0 m, got {arch_clearance}"
    );
    assert!((arch_clearance - 3.5).abs() < 1e-4);

    // Verify arch pillar side faces exist at x=6 (+X facing into tunnel) and x=12 (-X facing into tunnel)
    // across y in [2.0, 5.5], z in [12.0, 18.0].
    let mut left_pillar_area = 0.0f32;
    let mut right_pillar_area = 0.0f32;
    for tri in pkt.indices.chunks_exact(3) {
        let a = pkt.positions[tri[0] as usize];
        let b = pkt.positions[tri[1] as usize];
        let c = pkt.positions[tri[2] as usize];
        let n = pkt.normals[tri[0] as usize];
        let y_min = a[1].min(b[1]).min(c[1]);
        let y_max = a[1].max(b[1]).max(c[1]);
        let z_min = a[2].min(b[2]).min(c[2]);
        let z_max = a[2].max(b[2]).max(c[2]);
        if y_min >= 1.99 && y_max <= 5.51 && z_min >= 11.99 && z_max <= 18.01 {
            if n[0] > 0.5 && (a[0] - 6.0).abs() < 1e-3 {
                left_pillar_area += tri_area(a, b, c);
            }
            if n[0] < -0.5 && (a[0] - 12.0).abs() < 1e-3 {
                right_pillar_area += tri_area(a, b, c);
            }
        }
    }
    let expected_pillar_area = 6.0 * 3.5; // 6 m long tunnel x 3.5 m height = 21 m^2
    assert!(
        (left_pillar_area - expected_pillar_area).abs() < 1e-3,
        "left arch pillar wall area mismatch: got {left_pillar_area}, expected {expected_pillar_area}"
    );
    assert!(
        (right_pillar_area - expected_pillar_area).abs() < 1e-3,
        "right arch pillar wall area mismatch: got {right_pillar_area}, expected {expected_pillar_area}"
    );

    // 2. Verify stone bridge at lx in 16..24, lz in 4..8:
    //    ground at y=2.0, underside at y=6.5 (-Y), deck at y=7.75 (+Y).
    let bridge_visual = raycast_visual_y(&pkt, 19.5, 5.5);
    assert_eq!(bridge_visual.len(), 3);
    assert!((bridge_visual[0].0 - 2.0).abs() < 1e-4 && bridge_visual[0].1);
    assert!((bridge_visual[1].0 - 6.5).abs() < 1e-4 && !bridge_visual[1].1);
    assert!((bridge_visual[2].0 - 7.75).abs() < 1e-4 && bridge_visual[2].1);

    let bridge_collider = raycast_collider_y(&pkt, 19.5, 5.5);
    let bridge_clearance = bridge_collider[1].0 - bridge_collider[0].0;
    assert!((bridge_clearance - 4.5).abs() < 1e-4);

    // 3. Verify basement room at lx in 20..26, lz in 22..28:
    //    floor at y=7.5, ceiling at y=11.0 (-Y), terrace roof at y=12.0 (+Y).
    let bsmt = raycast_visual_y(&pkt, 22.5, 24.5);
    assert_eq!(bsmt.len(), 3);
    assert!((bsmt[0].0 - 7.5).abs() < 1e-4 && bsmt[0].1);
    assert!((bsmt[1].0 - 11.0).abs() < 1e-4 && !bsmt[1].1);
    assert!((bsmt[2].0 - 12.0).abs() < 1e-4 && bsmt[2].1);

    // 4. Verify zero wasted unseen bedrock bottom faces at y = -4.0 m.
    let bedrock_bottoms = pkt
        .indices
        .chunks_exact(3)
        .filter(|tri| {
            pkt.normals[tri[0] as usize][1] < -0.5
                && (pkt.positions[tri[0] as usize][1] - (-4.0)).abs() < 1e-3
        })
        .count();
    assert_eq!(bedrock_bottoms, 0, "must not emit unseen bedrock bottom faces at y=-4.0");

    // Verify exact underside surface area:
    // Arch (6*6 = 36) + Bridge (8*4 = 32) + Basement (6*6 = 36) = 104 m^2!
    let areas = axial_areas(&pkt);
    assert!(
        (areas[1] - 104.0).abs() < 1e-3,
        "expected exactly 104.0 m^2 of underside (-Y) faces, got {:.3}",
        areas[1]
    );
}

// ---------------------------------------------------------------------------
// 2. Greedy Quad Merging Triangle Reduction (>= 40%) & Lossless Equivalence
// ---------------------------------------------------------------------------

#[test]
fn greedy_meshing_achieves_strong_reduction_with_identical_surface_and_bounds() {
    let rev = TerrainRevision::v05([7u8; 32], 0, 1);
    let tile = single_tile_mesher_fixture(rev);

    let (greedy_pkt, greedy_stats) = mesh_tile_with_options(
        &tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            greedy_merge: true,
            bake_ao: true,
        },
    );
    let (naive_pkt, naive_stats) = mesh_tile_with_options(
        &tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            greedy_merge: false,
            bake_ao: true,
        },
    );

    assert_valid_cw_winding_and_non_degenerate(&greedy_pkt);
    assert_valid_cw_winding_and_non_degenerate(&naive_pkt);

    let reduction_pct = 100.0
        * (1.0 - (greedy_stats.visual_triangles as f64) / (naive_stats.visual_triangles as f64));
    eprintln!(
        "[v05_mesher] single_tile_mesher_fixture: naive={} tris, greedy={} tris, reduction={:.2}%, undersides={} quads ({} raw)",
        naive_stats.visual_triangles,
        greedy_stats.visual_triangles,
        reduction_pct,
        greedy_stats.merged_bottom_quads,
        greedy_stats.raw_bottom_faces
    );
    assert!(
        reduction_pct >= 40.0,
        "expected >= 40% greedy triangle reduction on fixture, got {reduction_pct:.2}%"
    );

    // Exact identical AABB bounds.
    let (g_min, g_max) = mesh_aabb(&greedy_pkt);
    let (n_min, n_max) = mesh_aabb(&naive_pkt);
    for axis in 0..3 {
        assert!((g_min[axis] - n_min[axis]).abs() < 1e-4);
        assert!((g_max[axis] - n_max[axis]).abs() < 1e-4);
    }

    // Exact identical surface area across all 6 axial orientations.
    let g_areas = axial_areas(&greedy_pkt);
    let n_areas = axial_areas(&naive_pkt);
    for dir in 0..6 {
        assert!(
            (g_areas[dir] - n_areas[dir]).abs() < 1e-3,
            "axial area mismatch on dir {dir}: greedy={} vs naive={}",
            g_areas[dir],
            n_areas[dir]
        );
    }

    // Also test a pure flat/terraced 32x32 hillside tile -> expect > 90% reduction.
    let mut flat_terraced =
        ColumnTile::new(0, 0, DEFAULT_TILE_CELLS, 1.0, 0, rev).unwrap();
    for lz in 0..DEFAULT_TILE_CELLS {
        for lx in 0..DEFAULT_TILE_CELLS {
            let h = if lz < 16 { 4.0 } else { 8.0 };
            let span = SolidSpan::from_meters(
                0.0,
                h,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .unwrap();
            flat_terraced
                .set_column(lx, lz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }
    let (_, g_flat) = mesh_tile_with_options(
        &flat_terraced,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            greedy_merge: true,
            bake_ao: true,
        },
    );
    let (_, n_flat) = mesh_tile_with_options(
        &flat_terraced,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            greedy_merge: false,
            bake_ao: true,
        },
    );
    let flat_red =
        100.0 * (1.0 - (g_flat.visual_triangles as f64) / (n_flat.visual_triangles as f64));
    assert!(
        flat_red >= 90.0,
        "expected >= 90% reduction on pure 2-terrace tile, got {flat_red:.2}%"
    );
}

// ---------------------------------------------------------------------------
// 3. Single-Source-of-Truth Collision (<= 1 mm Deviation & Multi-Span Passage)
// ---------------------------------------------------------------------------

#[test]
fn collider_matches_visual_and_authoritative_spans_within_1mm_across_all_cells() {
    let fixture = MultiLayerTestFixture::build();
    let tile = &fixture.mesher_tile;
    let pkt = mesh_tile(tile, 0, &NeighborColumns::none(), None);

    let mut checked_layers = 0usize;
    let mut max_dev_m = 0.0f32;

    for lz in 0..tile.tile_cells {
        for lx in 0..tile.tile_cells {
            let x = (lx as f32) + 0.5;
            let z = (lz as f32) + 0.5;
            let col = tile.get_column(lx, lz).unwrap();

            let vis_hits = raycast_visual_y(&pkt, x, z);
            let col_hits = raycast_collider_y(&pkt, x, z);
            assert_eq!(
                vis_hits.len(),
                col_hits.len(),
                "visual vs collider hit count mismatch at ({lx}, {lz})"
            );

            // Check every visual hit matches its collider hit within <= 1 mm (0.001 m).
            for (vh, ch) in vis_hits.iter().zip(col_hits.iter()) {
                assert_eq!(vh.1, ch.1, "normal orientation mismatch at ({lx}, {lz})");
                let dev = (vh.0 - ch.0).abs();
                max_dev_m = max_dev_m.max(dev);
                assert!(
                    dev <= 0.001,
                    "visual/collider deviation {dev} m exceeds 1 mm at ({lx}, {lz})"
                );
            }

            // Check every authoritative walkable span top exists in `collider_tris` within <= 1 mm.
            let col_tops: Vec<f32> = col_hits.iter().filter(|h| h.1).map(|h| h.0).collect();
            let expected_tops: Vec<f32> = col
                .spans()
                .iter()
                .enumerate()
                .filter(|(i, _)| col.clearance_above(*i) > seed_core::relief::Q::ZERO)
                .map(|(_, s)| s.hi_q.to_meters_f32())
                .collect();
            assert_eq!(
                col_tops.len(),
                expected_tops.len(),
                "collider top count mismatch at ({lx}, {lz})"
            );
            for (ct, et) in col_tops.iter().zip(expected_tops.iter()) {
                let dev = (ct - et).abs();
                max_dev_m = max_dev_m.max(dev);
                assert!(dev <= 0.001, "span/collider mismatch {dev} m at ({lx}, {lz})");
                checked_layers += 1;
            }
        }
    }

    assert!(checked_layers > 1_024, "should verify > 1024 multi-span layers");
    assert!(max_dev_m <= 0.001);

    // Also test the negative-quadrant natural rock arch & cross-zero bridge in MultiLayerTestFixture.world!
    let neg_tile = fixture.world.tiles.get(&(-1, -1)).expect("tile (-1, -1)");
    let neg_nbrs = NeighborColumns::from_world(&fixture.world, -1, -1);
    let neg_pkt = mesh_tile(neg_tile, 0, &neg_nbrs, None);
    assert_valid_cw_winding_and_non_degenerate(&neg_pkt);

    // ARCH_CENTER_XZ = [-8.5, -5.5] -> tile (-1, -1) origin is (-32, -32), local = (23.5, 26.5).
    let arch_lx = (ARCH_CENTER_XZ[0] + 32.0) as f32;
    let arch_lz = (ARCH_CENTER_XZ[1] + 32.0) as f32;
    let hits = raycast_collider_y(&neg_pkt, arch_lx, arch_lz);
    assert_eq!(hits.len(), 3, "negative-quadrant arch must have floor, ceiling, roof");
    assert!((hits[0].0 - 0.0).abs() < 1e-4 && hits[0].1);
    assert!((hits[1].0 - 4.0).abs() < 1e-4 && !hits[1].1);
    assert!((hits[2].0 - 6.5).abs() < 1e-4 && hits[2].1);
    assert!(hits[1].0 - hits[0].0 >= 3.0);
}

// ---------------------------------------------------------------------------
// 4. Baked 4-Corner Contact AO & Anisotropic Diagonal Flipping
// ---------------------------------------------------------------------------

#[test]
fn contact_ao_darkens_cliff_foot_and_arch_underside_and_flips_diagonal() {
    let rev = TerrainRevision::v05([11u8; 32], 0, 1);
    let mut tile = ColumnTile::new(0, 0, 8, 1.0, 0, rev).unwrap();

    // Flat floor at y=0, with a tall L-shaped cliff block at lx >= 4, lz >= 4 (y=4) creating a
    // crisp concave corner at (lx=3, lz=3) and cliff-foot cells at (lx=3, lz=5).
    for lz in 0..8 {
        for lx in 0..8 {
            let top = if lx >= 4 && lz >= 4 { 4.0 } else { 0.0 };
            let span = SolidSpan::from_meters(
                -2.0,
                top,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE,
            )
            .unwrap();
            tile.set_column(lx, lz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }
    // Add an arch roof spanning lx in 1..3, lz in 1..3 at [3.5, 5.5).
    let roof = SolidSpan::from_meters(
        3.5,
        5.5,
        ReliefMaterialId::LIMESTONE,
        OWNER_NATURAL_ARCH,
        SpanFlags::WALKABLE | SpanFlags::OVERHANG_ROOF,
    )
    .unwrap();
    for lz in 1..3 {
        for lx in 1..3 {
            let mut col = tile.get_column(lx, lz).unwrap().clone();
            col.insert_overwrite(roof).unwrap();
            tile.set_column(lx, lz, col).unwrap();
        }
    }

    let pkt = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    assert_valid_cw_winding_and_non_degenerate(&pkt);

    // Inspect vertex AO (`color[3]`) on:
    // (a) Open sunlit plateau top at (6.5, 4.0, 6.5) -> ao == 1.0
    // (b) Cliff-foot contact vertex at (4.0, 0.0, 5.5) -> ao < 0.90
    // (c) Arch underside ceiling at y = 3.5 -> ao < 0.90
    let mut plateau_ao_max = 0.0f32;
    let mut cliff_foot_ao_min = 1.0f32;
    let mut underside_ao_max = 0.0f32;
    let mut flipped_quad_seen = false;

    for (i, pos) in pkt.positions.iter().enumerate() {
        let n = pkt.normals[i];
        let ao = pkt.colors[i][3];
        if n[1] > 0.5 && (pos[1] - 4.0).abs() < 1e-3 && pos[0] >= 5.0 && pos[2] >= 5.0 {
            plateau_ao_max = plateau_ao_max.max(ao);
        }
        if n[1] > 0.5 && pos[1].abs() < 1e-3 && (pos[0] - 4.0).abs() < 1e-3 && pos[2] >= 4.0 {
            cliff_foot_ao_min = cliff_foot_ao_min.min(ao);
        }
        if n[1] < -0.5 && (pos[1] - 3.5).abs() < 1e-3 {
            underside_ao_max = underside_ao_max.max(ao);
        }
    }

    // Check that at least one quad used the flipped diagonal `(b, b+1, b+3), (b+1, b+2, b+3)`.
    for quad_idx in pkt.indices.chunks_exact(6) {
        if quad_idx[0] + 1 == quad_idx[1]
            && quad_idx[0] + 3 == quad_idx[2]
            && quad_idx[0] + 1 == quad_idx[3]
            && quad_idx[0] + 2 == quad_idx[4]
            && quad_idx[0] + 3 == quad_idx[5]
        {
            flipped_quad_seen = true;
        }
    }

    assert!((plateau_ao_max - 1.0).abs() < 1e-4, "open plateau should have AO=1.0");
    assert!(
        cliff_foot_ao_min < 0.88,
        "cliff-foot crevice should be darkened, got {cliff_foot_ao_min}"
    );
    assert!(
        underside_ao_max < 0.90,
        "arch underside should be darker than open sky, got {underside_ao_max}"
    );
    assert!(
        flipped_quad_seen,
        "anisotropic corner cell (3,3) should trigger quad diagonal flip"
    );
}

// ---------------------------------------------------------------------------
// 5. Semantic Material Channels (`custom0`, `custom1`) & `material_fn` World Coords
// ---------------------------------------------------------------------------

#[test]
fn semantic_material_channels_pack_custom0_and_custom1_cleanly() {
    let rev = TerrainRevision::v05([13u8; 32], 0, 1);
    let mut tile = ColumnTile::new(-1, -1, 8, 1.0, 0, rev).unwrap();
    for lz in 0..8 {
        for lx in 0..8 {
            let top = if lz < 4 { 2.0 } else { 6.0 };
            let mat = if lx < 4 {
                ReliefMaterialId::GRASS_MEADOW
            } else {
                ReliefMaterialId::BASALT
            };
            let span = SolidSpan::from_meters(
                -2.0,
                top,
                mat,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE,
            )
            .unwrap();
            tile.set_column(lx, lz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }

    // 1. Default material packing (`material_fn = None`):
    //    Verify vertical cliff walls under GRASS_MEADOW get rock-dominant custom1[1], not turf!
    let default_pkt = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    assert_valid_cw_winding_and_non_degenerate(&default_pkt);

    let mut saw_turf_top = false;
    let mut saw_rock_cliff_under_grass = false;
    for i in 0..default_pkt.positions.len() {
        let c0 = default_pkt.custom0[i];
        let c1 = default_pkt.custom1[i];
        assert!(c0.iter().all(|v| v.is_finite() && *v >= 0.0 && *v <= 1.0));
        assert!(c1.iter().all(|v| v.is_finite() && *v >= 0.0));
        let sum: f32 = c1.iter().sum();
        assert!((sum - 1.0).abs() <= 1e-3, "custom1 weights must sum to 1.0, got {sum}");

        let pos = default_pkt.positions[i];
        let n = default_pkt.normals[i];
        if pos[0] < 3.9 && n[1] > 0.5 {
            assert!(
                c1[0] > 0.7,
                "meadow top should be turf-dominant (canonical custom1[0]), got {c1:?}"
            );
            saw_turf_top = true;
        }
        if pos[0] < 3.9 && n[2] < -0.5 {
            assert!(
                c1[1] > 0.7,
                "vertical cliff wall under grass meadow must pack rock-dominant custom1[1], got {c1:?}"
            );
            saw_rock_cliff_under_grass = true;
        }
    }
    assert!(saw_turf_top && saw_rock_cliff_under_grass);

    // 2. Custom `material_fn` verifying negative world coordinates (-8..0) and unnormalized weights:
    let custom_fn = |wx: f64, _wy: f64, wz: f64, mat: ReliefMaterialId| -> SurfaceMaterialSample {
        assert!(
            wx >= -8.0 && wx <= 0.0 && wz >= -8.0 && wz <= 0.0,
            "tile (-1, -1) with 8x1m cells must pass world coords in [-8, 0], got ({wx}, {wz})"
        );
        let lith = if mat == ReliefMaterialId::BASALT {
            LithologyId::Basalt
        } else {
            LithologyId::CoastalCliff
        };
        SurfaceMaterialSample {
            lithology: lith,
            wetness: 0.60,
            macro_slope_rad: std::f32::consts::FRAC_PI_4,
            soil_depth_m: 1.0,
            exposure: 0.5,
            curvature: 0.0,
            strata_phase: 0.25,
            weights: [3.0, 1.0, 0.0, 0.0], // intentionally unnormalized
            custom0: [0.0; 4],
            custom1: [0.0; 4],
        }
    };
    let custom_pkt = mesh_tile(&tile, 0, &NeighborColumns::none(), Some(&custom_fn));
    assert_valid_cw_winding_and_non_degenerate(&custom_pkt);

    for i in 0..custom_pkt.positions.len() {
        let c0 = custom_pkt.custom0[i];
        let c1 = custom_pkt.custom1[i];
        assert!((c0[1] - 0.60).abs() < 1e-4, "wetness mismatch");
        assert!((c0[2] - 0.50).abs() < 1e-4, "macro_slope_norm mismatch (pi/4 / pi/2 = 0.5)");
        assert!((c0[3] - 0.50).abs() < 1e-4, "soil_depth_norm mismatch (1.0 / 2.0 = 0.5)");
        assert!((c1[0] - 0.75).abs() < 1e-4);
        assert!((c1[1] - 0.25).abs() < 1e-4);
    }

    // 3. Canonical WP-070-H encode_surface authority check:
    //    `pack_surface_material_channels` always encodes from semantic fields + canonical
    //    `weights` ([grass, rock, damp_earth, special]), never blindly echoing stale custom0/custom1.
    let sample = SurfaceMaterialSample {
        lithology: LithologyId::Granite,
        wetness: 0.2,
        macro_slope_rad: 0.3,
        soil_depth_m: 0.4,
        exposure: 0.5,
        curvature: 0.1,
        strata_phase: 0.2,
        weights: [0.4, 0.3, 0.2, 0.1],
        custom0: [0.99, 0.99, 0.99, 0.99],
        custom1: [0.0, 0.0, 0.0, 1.0],
    };
    let (pc0, pc1) = pack_surface_material_channels(&sample);
    assert!((pc0[0] - (f32::from(LithologyId::Granite.as_u8()) / 7.0)).abs() < 1e-5);
    assert!((pc0[1] - 0.2).abs() < 1e-5);
    assert!((pc0[2] - (0.3 / std::f32::consts::FRAC_PI_2)).abs() < 1e-5);
    assert!((pc0[3] - 0.2).abs() < 1e-5);
    assert!((pc1[0] - 0.4).abs() < 1e-5);
    assert!((pc1[1] - 0.3).abs() < 1e-5);
    assert!((pc1[2] - 0.2).abs() < 1e-5);
    assert!((pc1[3] - 0.1).abs() < 1e-5);
}

// ---------------------------------------------------------------------------
// 6. Cross-Tile Neighbor Culling (Zero Internal Seams Across x = 0 Bridge)
// ---------------------------------------------------------------------------

#[test]
fn cross_tile_bridge_straddling_zero_has_zero_internal_wall() {
    let fixture = MultiLayerTestFixture::build();
    let tile_west = fixture.world.tiles.get(&(-1, 0)).expect("tile (-1, 0)");
    let tile_east = fixture.world.tiles.get(&(0, 0)).expect("tile (0, 0)");

    let pkt_west = mesh_tile(
        tile_west,
        0,
        &NeighborColumns::from_world(&fixture.world, -1, 0),
        None,
    );
    let pkt_east = mesh_tile(
        tile_east,
        0,
        &NeighborColumns::from_world(&fixture.world, 0, 0),
        None,
    );
    assert_valid_cw_winding_and_non_degenerate(&pkt_west);
    assert_valid_cw_winding_and_non_degenerate(&pkt_east);

    // Bridge spans z in 2..=5, x in -2..=5 across the tile seam x = 0 (west local x=32, east local x=0).
    // There MUST be ZERO vertical wall triangles at the shared border inside z in [2, 6]!
    let west_seam_walls = pkt_west
        .indices
        .chunks_exact(3)
        .filter(|tri| {
            let p0 = pkt_west.positions[tri[0] as usize];
            let p1 = pkt_west.positions[tri[1] as usize];
            let p2 = pkt_west.positions[tri[2] as usize];
            let z_mid = (p0[2] + p1[2] + p2[2]) / 3.0;
            (p0[0] - 32.0).abs() < 1e-3
                && (p1[0] - 32.0).abs() < 1e-3
                && (p2[0] - 32.0).abs() < 1e-3
                && z_mid >= 2.0
                && z_mid <= 6.0
        })
        .count();
    let east_seam_walls = pkt_east
        .indices
        .chunks_exact(3)
        .filter(|tri| {
            let p0 = pkt_east.positions[tri[0] as usize];
            let p1 = pkt_east.positions[tri[1] as usize];
            let p2 = pkt_east.positions[tri[2] as usize];
            let z_mid = (p0[2] + p1[2] + p2[2]) / 3.0;
            p0[0].abs() < 1e-3
                && p1[0].abs() < 1e-3
                && p2[0].abs() < 1e-3
                && z_mid >= 2.0
                && z_mid <= 6.0
        })
        .count();

    assert_eq!(west_seam_walls, 0, "west bridge side must have zero internal cap at x=0");
    assert_eq!(east_seam_walls, 0, "east bridge side must have zero internal cap at x=0");

    // Verify bridge underside clearance on BOTH sides of x = 0!
    let hits_neg = raycast_collider_y(&pkt_west, (BRIDGE_NEG_XZ[0] + 32.0) as f32, BRIDGE_NEG_XZ[1] as f32);
    let hits_pos = raycast_collider_y(&pkt_east, BRIDGE_POS_XZ[0] as f32, BRIDGE_POS_XZ[1] as f32);
    assert_eq!(hits_neg.len(), 3);
    assert_eq!(hits_pos.len(), 3);
    assert!((hits_neg[1].0 - hits_neg[0].0 - 5.0).abs() < 1e-4);
    assert!((hits_pos[1].0 - hits_pos[0].0 - 5.0).abs() < 1e-4);
}

// ---------------------------------------------------------------------------
// 7. Cross-LOD Border Stitching (`0.5m <-> 1m`, `1m <-> 2m`, `2m <-> 4m`)
// ---------------------------------------------------------------------------

/// Verify that along `side`, ZERO vertical crack seams exist between `fine` and `coarse_neighbor`:
/// at every fine border cell `i`, for every top surface in `fine_columns`:
/// - either the stitched border edge vertex height matches `coarse_neighbor` within `<= 1e-3 m`,
/// - OR an outward-facing visual wall/skirt in `fine` covers the full `[min, max]` interval between them.
fn assert_zero_border_cracks(
    fine: &MeshPacket,
    fine_columns: &ColumnTile,
    coarse_neighbor: &ColumnTile,
    side: TileEdge,
) {
    let fine_n = fine_columns.tile_cells as usize;
    let fine_cs = fine_columns.cell_size_m;
    let fine_span = (fine_n as f32) * fine_cs;
    let (b_axis, u_axis, border_coord) = match side {
        TileEdge::West => (0usize, 2usize, 0.0f32),
        TileEdge::East => (0usize, 2usize, fine_span),
        TileEdge::North => (2usize, 0usize, 0.0f32),
        TileEdge::South => (2usize, 0usize, fine_span),
    };

    let (fx0_q, fz0_q) = fine_columns.origin_q().unwrap();
    let fx0 = fx0_q.to_meters();
    let fz0 = fz0_q.to_meters();
    let coarse_cs = f64::from(coarse_neighbor.cell_size_m);

    for i in 0..fine_n {
        let u_mid = ((i as f32) + 0.5) * fine_cs;
        let (wx, wz) = match side {
            TileEdge::West => (fx0 - 0.5 * coarse_cs, fz0 + f64::from(u_mid)),
            TileEdge::East => (fx0 + f64::from(fine_span) + 0.5 * coarse_cs, fz0 + f64::from(u_mid)),
            TileEdge::North => (fx0 + f64::from(u_mid), fz0 - 0.5 * coarse_cs),
            TileEdge::South => (fx0 + f64::from(u_mid), fz0 + f64::from(fine_span) + 0.5 * coarse_cs),
        };
        let Some((clx, clz)) = coarse_neighbor.world_to_local(wx, wz) else {
            continue;
        };
        let Some(coarse_col) = coarse_neighbor.get_column(clx, clz) else {
            continue;
        };
        let (flx, flz) = match side {
            TileEdge::West => (0, i as u32),
            TileEdge::East => (fine_columns.tile_cells - 1, i as u32),
            TileEdge::North => (i as u32, 0),
            TileEdge::South => (i as u32, fine_columns.tile_cells - 1),
        };
        let Some(fine_col) = fine_columns.get_column(flx, flz) else {
            continue;
        };

        // Sample the stitched visual top elevation on `side` just inside `border_coord` (at `1e-3 m` inward).
        let inward = match side {
            TileEdge::West | TileEdge::North => 1e-3f32,
            TileEdge::East | TileEdge::South => -1e-3f32,
        };
        let (sx, sz) = match side {
            TileEdge::West | TileEdge::East => (border_coord + inward, u_mid),
            TileEdge::North | TileEdge::South => (u_mid, border_coord + inward),
        };
        let stitched_tops: Vec<f32> = raycast_visual_y(fine, sx, sz)
            .into_iter()
            .filter(|h| h.1)
            .map(|h| h.0)
            .collect();
        let expected_fine_tops = fine_col
            .spans()
            .iter()
            .enumerate()
            .filter(|(si, _)| fine_col.clearance_above(*si) > seed_core::relief::Q::ZERO)
            .count();
        assert_eq!(
            stitched_tops.len(),
            expected_fine_tops,
            "stitched border cell {i} on {side:?} lost/duplicated top layers"
        );

        // Collect all vertical border wall intervals covering `u_mid` directly on `border_coord`.
        let mut wall_intervals: Vec<(f32, f32)> = Vec::new();
        for tri in fine.indices.chunks_exact(3) {
            let p = [
                fine.positions[tri[0] as usize],
                fine.positions[tri[1] as usize],
                fine.positions[tri[2] as usize],
            ];
            if p.iter().all(|v| (v[b_axis] - border_coord).abs() <= 1e-3) {
                let u_min = p[0][u_axis].min(p[1][u_axis]).min(p[2][u_axis]);
                let u_max = p[0][u_axis].max(p[1][u_axis]).max(p[2][u_axis]);
                if u_mid >= u_min - 1e-3 && u_mid <= u_max + 1e-3 {
                    let y_min = p[0][1].min(p[1][1]).min(p[2][1]);
                    let y_max = p[0][1].max(p[1][1]).max(p[2][1]);
                    if y_max - y_min > 1e-4 {
                        wall_intervals.push((y_min, y_max));
                    }
                }
            }
        }

        // Check every exposed top surface of `fine_col` against `coarse_col`.
        let coarse_tops: Vec<f32> = coarse_col
            .spans()
            .iter()
            .enumerate()
            .filter(|(si, _)| coarse_col.clearance_above(*si) > seed_core::relief::Q::ZERO)
            .map(|(_, s)| s.hi_q.to_meters_f32())
            .collect();

        for &y_stitched in &stitched_tops {
            let nearest_coarse = coarse_tops
                .iter()
                .copied()
                .min_by(|a, b| (a - y_stitched).abs().total_cmp(&(b - y_stitched).abs()));
            if let Some(y_c) = nearest_coarse {
                let gap = (y_stitched - y_c).abs();
                if gap <= 1e-2 {
                    continue; // Sealed cleanly by border vertex clamping!
                }
                // Otherwise (steep cliff exceeding snap tolerance where fine > coarse), a border
                // wall/skirt must cover `[y_c, y_stitched]`!
                if y_stitched > y_c {
                    let covered = wall_intervals
                        .iter()
                        .any(|&(lo, hi)| lo <= y_c + 1e-2 && hi >= y_stitched - 1e-2);
                    assert!(
                        covered,
                        "UNSEALED vertical crack seam on {side:?} cell {i} (u={u_mid}): fine={y_stitched}, coarse={y_c}, walls={wall_intervals:?}"
                    );
                }
            }
        }
    }
}

#[test]
fn lod_stitching_05m_to_1m_seals_slope_and_arch_preserving_interior_and_collider() {
    let rev = TerrainRevision::v05([19u8; 32], 0, 1);

    // Fine tile (0, 0): 32 x 0.5 m = 16.0 m world span, LOD 0.
    // Coarse tile (1, 0): 16 x 1.0 m = 16.0 m world span, LOD 1 (touching East edge x = 16.0 m).
    let mut fine_tile = ColumnTile::new(0, 0, 32, 0.5, 0, rev).unwrap();
    let mut coarse_tile = ColumnTile::new(1, 0, 16, 1.0, 1, rev).unwrap();

    // Smooth sloping hillside rising along +Z (0.5 m per meter), PLUS a multi-span arch
    // crossing the East LOD border across z in [6.0, 10.0)!
    for lz in 0..32u32 {
        let wz = (lz as f64 + 0.5) * 0.5;
        let top = 2.0 + 0.45 * wz;
        for lx in 0..32u32 {
            let mut col = ColumnSpans::single(
                SolidSpan::from_meters(
                    -4.0,
                    top,
                    ReliefMaterialId::LIMESTONE,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
                .unwrap(),
            )
            .unwrap();
            if (26..32).contains(&lx) && (12..20).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 4.0,
                    top + 5.5,
                    ReliefMaterialId::BRIDGE_MASONRY,
                    OWNER_STONE_BRIDGE,
                    SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK,
                )
                .unwrap();
                col.insert_overwrite(deck).unwrap();
            }
            fine_tile.set_column(lx, lz, col).unwrap();
        }
    }

    for lz in 0..16u32 {
        let wz = (lz as f64 + 0.5) * 1.0;
        let top = 2.0 + 0.45 * wz;
        for lx in 0..16u32 {
            let mut col = ColumnSpans::single(
                SolidSpan::from_meters(
                    -4.0,
                    top,
                    ReliefMaterialId::LIMESTONE,
                    OWNER_NATURAL_TERRAIN,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
                .unwrap(),
            )
            .unwrap();
            if lx < 4 && (6..10).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 4.0,
                    top + 5.5,
                    ReliefMaterialId::BRIDGE_MASONRY,
                    OWNER_STONE_BRIDGE,
                    SpanFlags::WALKABLE | SpanFlags::BRIDGE_DECK,
                )
                .unwrap();
                col.insert_overwrite(deck).unwrap();
            }
            coarse_tile.set_column(lx, lz, col).unwrap();
        }
    }

    let mut fine_pkt = mesh_tile(&fine_tile, 0, &NeighborColumns::none(), None);
    let collider_before = fine_pkt.collider_tris.clone();
    let digest_before = fine_pkt.digest;

    // Sample interior walk heights before stitching (strictly inside x <= 15.0 m).
    let mut interior_before = Vec::new();
    for iz in 0..32u32 {
        for ix in 0..30u32 {
            let x = (ix as f32 + 0.5) * 0.5;
            let z = (iz as f32 + 0.5) * 0.5;
            interior_before.push((x, z, raycast_visual_y(&fine_pkt, x, z)));
        }
    }

    let report = stitch_lod_border_with_report(&mut fine_pkt, &fine_tile, &coarse_tile, TileEdge::East);
    eprintln!(
        "[v05_mesher] LOD 0(0.5m)->1(1.0m) stitch report: clamped_verts={}, splits={}, skirts={}, closures={}, pruned_degen={}",
        report.clamped_vertices,
        report.split_triangles,
        report.skirt_quads,
        report.closure_triangles,
        report.removed_degenerate_triangles
    );

    assert!(report.clamped_vertices > 0, "sloped LOD border must clamp mismatched fine vertices");
    assert_ne!(fine_pkt.digest, digest_before, "digest must update after stitching");
    assert_valid_cw_winding_and_non_degenerate(&fine_pkt);
    assert_zero_border_cracks(&fine_pkt, &fine_tile, &coarse_tile, TileEdge::East);

    // Collider must be bit-for-bit unaltered (zero visual skirts / zero snagging lips!).
    assert_eq!(
        fine_pkt.collider_tris, collider_before,
        "stitch_lod_border must NEVER mutate collider_tris"
    );

    // Every interior walk surface must be completely untouched.
    for (x, z, expected_hits) in interior_before {
        let after = raycast_visual_y(&fine_pkt, x, z);
        assert_eq!(after.len(), expected_hits.len(), "interior hit count changed at ({x}, {z})");
        for (a, e) in after.iter().zip(expected_hits.iter()) {
            assert!(
                (a.0 - e.0).abs() <= 1e-5,
                "interior height shifted at ({x}, {z}): before={} after={}",
                e.0,
                a.0
            );
        }
    }

    // Bridge crossing the LOD border retains >= 3.5 m open passage clearance on BOTH sides of the
    // coarse step at z = 8.0 (lz=15 -> cz=7 at z=7.75, lz=16 -> cz=8 at z=8.25)!
    for (sample_z, expected_coarse_floor) in [(7.75f32, 2.0 + 0.45 * 7.5), (8.25f32, 2.0 + 0.45 * 8.5)]
    {
        let bridge_seam_hits = raycast_visual_y(&fine_pkt, 15.99, sample_z);
        assert_eq!(
            bridge_seam_hits.len(),
            3,
            "bridge crossing LOD border at z={sample_z} must stay 3-hit multi-span: {bridge_seam_hits:?}"
        );
        assert!(
            (bridge_seam_hits[0].0 - expected_coarse_floor).abs() < 0.02,
            "border floor at z={sample_z} should align with coarse floor {expected_coarse_floor}, got {}",
            bridge_seam_hits[0].0
        );
        assert!(
            bridge_seam_hits[1].0 - bridge_seam_hits[0].0 >= 3.5,
            "bridge clearance at z={sample_z} must remain >= 3.5 m after LOD stitching"
        );
    }
}

#[test]
fn lod_stitching_1m_to_2m_and_2m_to_4m_all_edges_and_sheer_cliff_skirts() {
    let rev = TerrainRevision::v05([23u8; 32], 0, 1);

    // 1. Test `1 m <-> 2 m` with a sheer 6 m cliff drop + sloped terrace across East border.
    let mut fine_1m = ColumnTile::new(0, 0, 32, 1.0, 1, rev).unwrap();
    let mut coarse_2m = ColumnTile::new(1, 0, 16, 2.0, 2, rev).unwrap();
    for lz in 0..32u32 {
        for lx in 0..32u32 {
            // North half (lz < 16): sheer cliff plateau at y = 12.0 m.
            // South half (lz >= 16): gentle slope rising 4.0 -> 8.0 m.
            let top = if lz < 16 {
                12.0
            } else {
                4.0 + 0.25 * f64::from(lz - 16)
            };
            fine_1m
                .set_column(
                    lx,
                    lz,
                    ColumnSpans::single(
                        SolidSpan::from_meters(
                            0.0,
                            top,
                            ReliefMaterialId::LIMESTONE,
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
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            // Coarse neighbor drops steeply to 6.0 m along North half (6 m cliff > snap tolerance!)
            // and matches sloped South half at 2 m quantization.
            let top = if lz < 8 {
                6.0
            } else {
                4.0 + 0.5 * f64::from(lz - 8) + 0.25
            };
            coarse_2m
                .set_column(
                    lx,
                    lz,
                    ColumnSpans::single(
                        SolidSpan::from_meters(
                            0.0,
                            top,
                            ReliefMaterialId::LIMESTONE,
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

    let mut pkt_1m = mesh_tile(&fine_1m, 1, &NeighborColumns::none(), None);
    let col_before = pkt_1m.collider_tris.clone();
    let rep_1m = stitch_lod_border_with_report(&mut pkt_1m, &fine_1m, &coarse_2m, TileEdge::East);
    assert!(rep_1m.skirt_quads >= 16, "sheer 6 m cliff must emit border skirt quads");
    assert!(rep_1m.clamped_vertices > 0, "sloped south half must clamp cleanly");
    assert_eq!(pkt_1m.collider_tris, col_before);
    assert_valid_cw_winding_and_non_degenerate(&pkt_1m);
    assert_zero_border_cracks(&pkt_1m, &fine_1m, &coarse_2m, TileEdge::East);

    // 2. Test `2 m <-> 4 m` across ALL 4 cardinal TileEdge directions (West, East, North, South).
    let mut center_2m = ColumnTile::new(0, 0, 16, 2.0, 2, rev).unwrap();
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            let h = 5.0 + 0.15 * f64::from(lx) + 0.20 * f64::from(lz);
            center_2m
                .set_column(
                    lx,
                    lz,
                    ColumnSpans::single(
                        SolidSpan::from_meters(
                            0.0,
                            h,
                            ReliefMaterialId::GRANITE,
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

    for (edge, tx, tz) in [
        (TileEdge::West, -1i64, 0i64),
        (TileEdge::East, 1i64, 0i64),
        (TileEdge::North, 0i64, -1i64),
        (TileEdge::South, 0i64, 1i64),
    ] {
        let mut coarse_4m = ColumnTile::new(tx, tz, 8, 4.0, 3, rev).unwrap();
        let (ox_q, oz_q) = coarse_4m.origin_q().unwrap();
        for lz in 0..8u32 {
            for lx in 0..8u32 {
                let wx = (ox_q.to_meters() + (f64::from(lx) + 0.5) * 4.0).clamp(0.0, 32.0);
                let wz = (oz_q.to_meters() + (f64::from(lz) + 0.5) * 4.0).clamp(0.0, 32.0);
                let h = 5.0 + 0.075 * wx + 0.10 * wz;
                coarse_4m
                    .set_column(
                        lx,
                        lz,
                        ColumnSpans::single(
                            SolidSpan::from_meters(
                                0.0,
                                h,
                                ReliefMaterialId::GRANITE,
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

        let mut pkt = mesh_tile(&center_2m, 2, &NeighborColumns::none(), None);
        let collider_orig = pkt.collider_tris.clone();
        stitch_lod_border(&mut pkt, &center_2m, &coarse_4m, edge);
        assert_eq!(pkt.collider_tris, collider_orig);
        assert_valid_cw_winding_and_non_degenerate(&pkt);
        assert_zero_border_cracks(&pkt, &center_2m, &coarse_4m, edge);
    }

    // Also test standalone skirt generator helper and downsample_column_tile helper.
    let down = downsample_column_tile(&fine_1m, 2, 2).expect("downsample 32x1m -> 16x2m");
    assert_eq!(down.tile_cells, 16);
    assert!((down.cell_size_m - 2.0).abs() < 1e-6);

    let mut skirt_pkt = mesh_tile(&fine_1m, 1, &NeighborColumns::none(), None);
    let skirt_col_before = skirt_pkt.collider_tris.clone();
    let skirt_quads = generate_border_skirt_strips(&mut skirt_pkt, &fine_1m, &coarse_2m, TileEdge::East);
    assert!(skirt_quads >= 16);
    assert_eq!(skirt_pkt.collider_tris, skirt_col_before);
    assert_valid_cw_winding_and_non_degenerate(&skirt_pkt);
}

// ---------------------------------------------------------------------------
// 8. Determinism & Empty Tile Safety
// ---------------------------------------------------------------------------

#[test]
fn deterministic_output_and_empty_tile_handling() {
    let rev = TerrainRevision::v05([42u8; 32], 3, 9);
    let empty = ColumnTile::new(-4, 7, DEFAULT_TILE_CELLS, 1.0, 0, rev).unwrap();
    let empty_pkt = mesh_tile(&empty, 0, &NeighborColumns::none(), None);
    assert!(empty_pkt.positions.is_empty());
    assert!(empty_pkt.indices.is_empty());
    assert!(empty_pkt.collider_tris.is_empty());
    assert_eq!(empty_pkt.tile_coords, [-4, 7]);
    empty_pkt.validate_geometry().unwrap();
    empty_pkt.verify_digest().unwrap();

    // Repeat meshing produces bit-identical buffers and SHA-256 digests.
    let tile = single_tile_mesher_fixture(rev);
    let p1 = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    let p2 = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    assert_eq!(p1, p2);
    assert_eq!(p1.digest, p2.digest);
}
