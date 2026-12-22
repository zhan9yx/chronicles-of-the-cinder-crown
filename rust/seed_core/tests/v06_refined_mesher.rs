//! WP-060-K comprehensive verification suite for adaptive near-field `0.125-0.25 m`
//! hard-edged voxel surface refinement (`refined_surface`), `mesher` integration, and
//! watertight cross-tile / cross-LOD `stitch` sealing.

use seed_core::relief::fixtures::{
    ARCH_CENTER_XZ, BRIDGE_NEG_XZ, BRIDGE_POS_XZ, MultiLayerTestFixture, OWNER_NATURAL_ARCH,
    OWNER_NATURAL_TERRAIN, OWNER_STONE_BRIDGE,
};
use seed_core::relief::mesher::refined_surface::{
    BoundaryFeatureKind, FeatureEdgeHint, MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M,
    RefinementBudget, RefinementCamera, SurfaceTopology, count_mesh_t_junctions,
    evaluate_surface_error_field, measure_max_walkable_deviation_m, refine_surface,
    refine_surface_with_report,
};
use seed_core::relief::mesher::{
    MesherOptions, NeighborColumns, mesh_tile, mesh_tile_refined,
};
use seed_core::relief::stitch::{
    TileEdge, audit_tile_seam_cracks, stitch_lod_border_with_report, stitch_refined_border,
    stitch_refined_tile_pair,
};
use seed_core::relief::{
    ColumnSpans, ColumnTile, DEFAULT_TILE_CELLS, LithologyId, MeshPacket, ReliefMaterialId,
    RockFormationSpec, SolidSpan, SpanFlags, SurfaceMaterialSample, TerrainRevision,
};

// ---------------------------------------------------------------------------
// Shared Geometry & Raycast Verification Helpers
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

fn edge_len(a: [f32; 3], b: [f32; 3]) -> f32 {
    let d = sub3(b, a);
    dot3(d, d).sqrt()
}

fn assert_valid_cw_non_degenerate_and_sealed(pkt: &MeshPacket) {
    pkt.validate_geometry()
        .expect("MeshPacket geometry must validate");
    pkt.verify_digest()
        .expect("MeshPacket SHA-256 digest must verify");

    for (vi, p) in pkt.positions.iter().enumerate() {
        assert!(
            p.iter().all(|c| c.is_finite()),
            "vertex {vi} has non-finite position: {p:?}"
        );
    }
    for (vi, n) in pkt.normals.iter().enumerate() {
        assert!(
            n.iter().all(|c| c.is_finite()),
            "vertex {vi} has non-finite normal: {n:?}"
        );
    }

    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let p0 = pkt.positions[tri[0] as usize];
        let p1 = pkt.positions[tri[1] as usize];
        let p2 = pkt.positions[tri[2] as usize];
        let n0 = pkt.normals[tri[0] as usize];
        let cw_n = cross3(sub3(p2, p0), sub3(p1, p0));
        let len_sq = dot3(cw_n, cw_n);
        assert!(
            len_sq > 1e-10,
            "triangle {ti} is degenerate (len_sq={len_sq}): {p0:?}, {p1:?}, {p2:?}"
        );
        let align = dot3(cw_n, n0);
        assert!(
            align > 0.0,
            "triangle {ti} violates Godot CW winding: align={align}, n={n0:?}, cw_n={cw_n:?}"
        );
    }
}

fn assert_strictly_hard_edged_voxel_facets(pkt: &MeshPacket) {
    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let p0 = pkt.positions[tri[0] as usize];
        let p1 = pkt.positions[tri[1] as usize];
        let p2 = pkt.positions[tri[2] as usize];
        let n0 = pkt.normals[tri[0] as usize];
        let n1 = pkt.normals[tri[1] as usize];
        let n2 = pkt.normals[tri[2] as usize];

        // Flat shading: every vertex of a voxel facet carries the exact same hard normal.
        assert!(
            dot3(n0, n1) > 0.9999 && dot3(n0, n2) > 0.9999,
            "triangle {ti} has smoothed/blended vertex normals: {n0:?}, {n1:?}, {n2:?}"
        );

        // Exact axis-aligned voxel facet normal (zero marching-cubes clay normals).
        let max_axis = n0[0].abs().max(n0[1].abs()).max(n0[2].abs());
        assert!(
            max_axis > 0.9995,
            "triangle {ti} normal is not crisp axis-aligned voxel facet: {n0:?}"
        );

        let cw_n = cross3(sub3(p2, p0), sub3(p1, p0));
        let inv = dot3(cw_n, cw_n).sqrt().recip();
        let geom_n = [cw_n[0] * inv, cw_n[1] * inv, cw_n[2] * inv];
        assert!(
            dot3(geom_n, n0) > 0.9995,
            "triangle {ti} normal {n0:?} disagrees with geometric facet normal {geom_n:?}"
        );
    }
}

fn intersect_vertical_tri(x: f32, z: f32, a: [f32; 3], b: [f32; 3], c: [f32; 3]) -> Option<(f32, f32)> {
    let v0x = b[0] - a[0];
    let v0z = b[2] - a[2];
    let v1x = c[0] - a[0];
    let v1z = c[2] - a[2];
    let denom = v0x * v1z - v1x * v0z;
    if denom.abs() <= 1e-8 {
        return None;
    }
    let px = x - a[0];
    let pz = z - a[2];
    let u = (px * v1z - v1x * pz) / denom;
    let v = (v0x * pz - px * v0z) / denom;
    let w = 1.0 - u - v;
    if u >= -1e-5 && v >= -1e-5 && w >= -1e-5 {
        let y = w * a[1] + u * b[1] + v * c[1];
        let cw_n = cross3(sub3(c, a), sub3(b, a));
        Some((y, cw_n[1]))
    } else {
        None
    }
}

/// Fast cell-indexed vertical raycaster over `pkt` so dense 16k-sample sweeps run in < 50 ms.
struct FastRayGrid {
    n: usize,
    cs: f32,
    cells: Vec<Vec<([f32; 3], [f32; 3], [f32; 3])>>,
}

impl FastRayGrid {
    fn build(pkt: &MeshPacket, n: u32, cs: f32) -> Self {
        let nu = n as usize;
        let mut cells = vec![Vec::new(); nu * nu];
        for tri in pkt.indices.chunks_exact(3) {
            let a = pkt.positions[tri[0] as usize];
            let b = pkt.positions[tri[1] as usize];
            let c = pkt.positions[tri[2] as usize];
            let min_x = a[0].min(b[0]).min(c[0]);
            let max_x = a[0].max(b[0]).max(c[0]);
            let min_z = a[2].min(b[2]).min(c[2]);
            let max_z = a[2].max(b[2]).max(c[2]);
            let ix0 = ((min_x / cs).floor() as isize).clamp(0, nu as isize - 1) as usize;
            let ix1 = ((max_x / cs).floor() as isize).clamp(0, nu as isize - 1) as usize;
            let iz0 = ((min_z / cs).floor() as isize).clamp(0, nu as isize - 1) as usize;
            let iz1 = ((max_z / cs).floor() as isize).clamp(0, nu as isize - 1) as usize;
            for iz in iz0..=iz1 {
                for ix in ix0..=ix1 {
                    cells[iz * nu + ix].push((a, b, c));
                }
            }
        }
        Self { n: nu, cs, cells }
    }

    fn raycast_y(&self, x: f32, z: f32) -> Vec<(f32, bool)> {
        let ix = ((x / self.cs).floor() as isize).clamp(0, self.n as isize - 1) as usize;
        let iz = ((z / self.cs).floor() as isize).clamp(0, self.n as isize - 1) as usize;
        let mut hits = Vec::new();
        for &(a, b, c) in &self.cells[iz * self.n + ix] {
            if let Some((y, ny)) = intersect_vertical_tri(x, z, a, b, c) {
                hits.push((y, ny > 0.0));
            }
        }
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
}

/// Build a `32 x 32` `0.5 m` hero near-field tile (`16 m x 16 m`) containing ALL 4 target
/// boundary features plus a broad flat interior meadow:
/// - Steep limestone cliff edge (`lz in 22..30`, `y = 8.0 m` dropping to `y = 2.0 m`)
/// - Natural rock arch / rock ledge (`lx in 6..12, lz in 22..28`, open air `[2.0, 5.5)`)
/// - Multi-step terrace (`lz in 14..22`, stepping `y = 2.5 -> 3.0 -> 3.5 m`)
/// - Cobblestone street deck with raised curb (`lx in 20..28, lz in 4..12`, `y = 2.25 m`)
/// - Broad flat meadow interior (`lx in 2..16, lz in 2..12`, flat `y = 2.0 m`)
fn build_hero_near_field_tile(rev: TerrainRevision) -> ColumnTile {
    let mut tile = ColumnTile::new(0, 0, 32, 0.5, 0, rev).expect("hero 0.5 m tile");

    for lz in 0..32u32 {
        for lx in 0..32u32 {
            let (top, mat, flags) = if lz >= 22 {
                (
                    8.0,
                    ReliefMaterialId::LIMESTONE,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
            } else if lz >= 19 {
                (
                    3.5,
                    ReliefMaterialId::LIMESTONE,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
            } else if lz >= 16 {
                (
                    3.0,
                    ReliefMaterialId::SANDSTONE,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
            } else if lz >= 14 {
                (
                    2.5,
                    ReliefMaterialId::GRASS_MEADOW,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
            } else if (20..28).contains(&lx) && (4..12).contains(&lz) {
                (
                    2.25,
                    ReliefMaterialId::COBBLE,
                    SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::MASONRY_PLINTH,
                )
            } else {
                (
                    2.0,
                    ReliefMaterialId::GRASS_MEADOW,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                )
            };

            let mut col = ColumnSpans::single(
                SolidSpan::from_meters(-4.0, top, mat, OWNER_NATURAL_TERRAIN, flags)
                    .expect("valid span"),
            )
            .expect("single col");

            // Natural rock arch carved into the cliff at lx in 6..12, lz in 22..28.
            if (6..12).contains(&lx) && (22..28).contains(&lz) {
                col.carve(
                    seed_core::relief::meters_to_q(2.0).unwrap(),
                    seed_core::relief::meters_to_q(5.5).unwrap(),
                )
                .expect("carve rock arch");
            }

            tile.set_column(lx, lz, col).expect("set col");
        }
    }

    tile
}

// ---------------------------------------------------------------------------
// 1. Selective Near-Field 0.125-0.25 m Refinement & Flat Interior Preservation
// ---------------------------------------------------------------------------

#[test]
fn near_field_refines_all_four_boundary_features_to_0125_025m_while_leaving_flat_interiors_coarse() {
    let rev = TerrainRevision::v05([101u8; 32], 0, 1);
    let tile = build_hero_near_field_tile(rev);
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    assert_valid_cw_non_degenerate_and_sealed(&base);

    let budget = RefinementBudget::near_field_hero(64_000);
    let near_topology = SurfaceTopology::new(&tile)
        .with_camera([8.0, 5.0, 8.0], None)
        .with_seed(42);

    let (refined, report) = refine_surface_with_report(&base, &budget, &near_topology);
    assert_valid_cw_non_degenerate_and_sealed(&refined);

    eprintln!(
        "[v06_refined_mesher] hero 0.5m tile: base_tris={} -> refined_tris={}, finest={:.3}m, refined_cells={} (cliff={}, terrace={}, curb={}, ledge={}), flat_skipped={}, max_walk_dev={:.4}m",
        report.input_visual_triangles,
        report.output_visual_triangles,
        report.finest_voxel_size_m,
        report.refined_cells,
        report.refined_cliff_cells,
        report.refined_terrace_cells,
        report.refined_curb_cells,
        report.refined_ledge_cells,
        report.skipped_flat_cells,
        report.max_walkable_deviation_m
    );

    // Must refine ALL 4 high-error near-field boundary feature categories down to 0.125-0.25 m!
    assert!(report.refined_cliff_cells > 0, "must refine cliff edges");
    assert!(report.refined_terrace_cells > 0, "must refine terrace steps");
    assert!(report.refined_curb_cells > 0, "must refine street curbs");
    assert!(report.refined_ledge_cells > 0, "must refine rock ledges/arches");
    assert!(
        report.finest_voxel_size_m >= 0.124 && report.finest_voxel_size_m <= 0.251,
        "finest voxel size must be in [0.125, 0.25] m, got {}",
        report.finest_voxel_size_m
    );
    assert!(
        (report.finest_voxel_size_m - 0.125).abs() <= 1e-4,
        "within 20 m of camera, 0.5 m hero tile must reach 0.125 m edge detail"
    );

    // Must skip flat interior cells rather than uniformly upsampling the tile!
    assert!(
        report.skipped_flat_cells > 400,
        "flat interior cells must stay unrefined, skipped={}",
        report.skipped_flat_cells
    );
    assert!(
        report.refined_cells < report.evaluated_cells / 2,
        "adaptive refinement must touch only boundary bands, not entire tile ({}/{})",
        report.refined_cells,
        report.evaluated_cells
    );

    // Verify genuine 0.125-0.25 m geometric edges actually exist in the emitted mesh!
    let mut fine_0125_025_edges = 0usize;
    for tri in refined.indices.chunks_exact(3) {
        let p = [
            refined.positions[tri[0] as usize],
            refined.positions[tri[1] as usize],
            refined.positions[tri[2] as usize],
        ];
        for e in 0..3 {
            let len = edge_len(p[e], p[(e + 1) % 3]);
            if (0.120..=0.255).contains(&len) {
                fine_0125_025_edges += 1;
            }
        }
    }
    assert!(
        fine_0125_025_edges > 200,
        "refined mesh must contain real 0.125-0.25 m geometric edges, got {fine_0125_025_edges}"
    );

    // Distant observer (> 140 m away) must perform ZERO near-field sub-voxel refinement!
    let far_topology = SurfaceTopology::new(&tile).with_camera([8.0, 20.0, 220.0], None);
    let (far_pkt, far_report) = refine_surface_with_report(&base, &budget, &far_topology);
    assert_eq!(far_report.refined_cells, 0, "distant tile must not be sub-voxel refined");
    assert_eq!(far_pkt.indices.len(), base.indices.len());
    assert_valid_cw_non_degenerate_and_sealed(&far_pkt);
}

// ---------------------------------------------------------------------------
// 2. Hard-Edged Voxel Aesthetic Guarantee (ZERO Marching-Cubes Clay)
// ---------------------------------------------------------------------------

#[test]
fn hard_edged_voxel_aesthetic_zero_smooth_clay_and_crisp_cliff_ledges() {
    let rev = TerrainRevision::v05([102u8; 32], 0, 1);
    let tile = build_hero_near_field_tile(rev);
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);

    let budget = RefinementBudget::near_field_hero(64_000);
    let topo = SurfaceTopology::new(&tile)
        .with_camera([8.0, 5.0, 8.0], None)
        .with_seed(77);

    let (refined, report) = refine_surface_with_report(&base, &budget, &topo);
    assert_valid_cw_non_degenerate_and_sealed(&refined);
    assert_strictly_hard_edged_voxel_facets(&refined);

    // Verify 3D geological cliff strata relief emitted genuine horizontal ledge tops (+Y),
    // overhang soffits (-Y), and lateral cheek returns (±X) strictly inside the cliff wall band!
    let mut cliff_ledge_tops = 0usize;
    let mut cliff_overhang_soffits = 0usize;
    let mut cliff_cheek_returns = 0usize;

    for tri in refined.indices.chunks_exact(3) {
        let a = refined.positions[tri[0] as usize];
        let b = refined.positions[tri[1] as usize];
        let c = refined.positions[tri[2] as usize];
        let n = refined.normals[tri[0] as usize];
        let cy = (a[1] + b[1] + c[1]) / 3.0;
        let cz = (a[2] + b[2] + c[2]) / 3.0;

        // Cliff wall lies at z = 11.0 m (lz = 22 * 0.5), y in (3.5, 8.0).
        if (10.7..=11.3).contains(&cz) && (3.6..=7.95).contains(&cy) {
            if n[1] > 0.9 {
                cliff_ledge_tops += 1;
            } else if n[1] < -0.9 {
                cliff_overhang_soffits += 1;
            } else if n[0].abs() > 0.9 {
                cliff_cheek_returns += 1;
            }
        }
    }

    assert!(
        report.emitted_refined_wall_quads > 40,
        "must emit refined cliff strata quads, got {}",
        report.emitted_refined_wall_quads
    );
    assert!(
        cliff_ledge_tops > 0 && cliff_overhang_soffits > 0 && cliff_cheek_returns > 0,
        "3D cliff relief must produce crisp ledges ({cliff_ledge_tops}), overhang soffits ({cliff_overhang_soffits}), and cheeks ({cliff_cheek_returns})"
    );
}

// ---------------------------------------------------------------------------
// 3. Authoritative Walkable Deviation <= 0.02 m (2 cm) & Multi-Span Preservation
// ---------------------------------------------------------------------------

#[test]
fn walkable_deviation_strictly_within_2cm_and_authoritative_collider_and_arches_preserved() {
    let fixture = MultiLayerTestFixture::build();
    let tile_1m = &fixture.mesher_tile;
    let base_1m = mesh_tile(tile_1m, 1, &NeighborColumns::none(), None);

    // Even if caller supplies an excessive walkable deviation request (0.50 m), RefinementBudget
    // MUST hard-clamp it below 0.02 m (2 cm)!
    let mut aggressive_budget = RefinementBudget::near_field_hero(120_000);
    aggressive_budget.max_walkable_deviation_m = 0.50;
    assert!(
        aggressive_budget.effective_max_walkable_deviation_m()
            <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M
    );

    let topo_1m = SurfaceTopology::new(tile_1m)
        .with_camera([12.0, 10.0, 14.0], None)
        .with_seed(9);
    let (refined_1m, rep_1m) = refine_surface_with_report(&base_1m, &aggressive_budget, &topo_1m);

    assert_valid_cw_non_degenerate_and_sealed(&refined_1m);
    assert_strictly_hard_edged_voxel_facets(&refined_1m);

    // Collider must remain bit-for-bit identical to authoritative ColumnTile single-source-of-truth!
    assert_eq!(
        refined_1m.collider_tris, base_1m.collider_tris,
        "refine_surface must preserve authoritative collider_tris bit-for-bit"
    );

    let measured_dev_1m = measure_max_walkable_deviation_m(&refined_1m, tile_1m);
    assert!(
        measured_dev_1m <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M,
        "measured walkable deviation {measured_dev_1m} m exceeds 0.02 m (2 cm)"
    );
    assert!(
        rep_1m.max_walkable_deviation_m <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M,
        "reported walkable deviation {} m exceeds 0.02 m",
        rep_1m.max_walkable_deviation_m
    );

    // Independent dense 0.25 m vertical raycast sweep verifying EVERY walkable top across the
    // entire 32x32 tile matches the authoritative ColumnTile within <= 0.02 m!
    let ray_grid = FastRayGrid::build(&refined_1m, tile_1m.tile_cells, tile_1m.cell_size_m);
    let mut dense_max_dev = 0.0f32;
    for iz in 0..128u32 {
        let z = (iz as f32 + 0.5) * 0.25;
        let lz = (iz / 4).min(31);
        for ix in 0..128u32 {
            let x = (ix as f32 + 0.5) * 0.25;
            let lx = (ix / 4).min(31);
            let col = tile_1m.get_column(lx, lz).unwrap();
            let auth_top = col.spans().last().unwrap().hi_q.to_meters_f32();
            let hits = ray_grid.raycast_y(x, z);
            let vis_top = hits
                .iter()
                .rev()
                .find(|h| h.1)
                .map(|h| h.0)
                .expect("every column must have a top walkable visual hit");
            let dev = (vis_top - auth_top).abs();
            dense_max_dev = dense_max_dev.max(dev);
            assert!(
                dev <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M,
                "dense raycast at ({x}, {z}) deviated by {dev} m > 0.02 m (vis={vis_top}, auth={auth_top})"
            );
        }
    }
    eprintln!(
        "[v06_refined_mesher] 16,384-sample dense raycast max walkable deviation = {:.4} m (<= 0.02 m)",
        dense_max_dev
    );

    // Verify natural rock arch open headroom is NEVER reduced (< 3.50 m)!
    // Sample strictly inside a 0.125 m sub-cell `(8.5625, 14.5625)` so the ray does not straddle
    // a 0.125 m sub-cell micro-step boundary.
    let arch_hits = ray_grid.raycast_y(8.5625, 14.5625);
    assert_eq!(arch_hits.len(), 3, "arch must remain 3-layer multi-span: {arch_hits:?}");
    let arch_clearance = arch_hits[1].0 - arch_hits[0].0;
    assert!(
        arch_clearance >= 3.48 && arch_clearance >= 3.0,
        "arch headroom must be preserved >= 3.0 m (nominal 3.5 m), got {arch_clearance}"
    );

    // Verify stone bridge open headroom is preserved >= 4.48 m!
    let bridge_hits = ray_grid.raycast_y(19.5625, 5.5625);
    assert_eq!(bridge_hits.len(), 3, "bridge must remain 3-layer multi-span: {bridge_hits:?}");
    assert!(
        bridge_hits[1].0 - bridge_hits[0].0 >= 4.48,
        "bridge clearance must be preserved"
    );

    // Verify protected hydro flume bed (lx in 2..5, lz in 20..30, y = 12.0 m) has 0.000 m deviation!
    for lz in 20..30u32 {
        for lx in 2..5u32 {
            let hits = ray_grid.raycast_y(lx as f32 + 0.5, lz as f32 + 0.5);
            let top_y = hits.iter().rev().find(|h| h.1).unwrap().0;
            assert!(
                (top_y - 12.0).abs() <= 1e-4,
                "protected flume bed at ({lx}, {lz}) must remain exact 12.0 m, got {top_y}"
            );
        }
    }
}

// ---------------------------------------------------------------------------
// 4. Strict Interior Watertightness (ZERO T-Junctions Across Mixed Densities)
// ---------------------------------------------------------------------------

#[test]
fn interior_watertightness_zero_t_junctions_across_mixed_0125_025_05_10m_transitions() {
    let rev = TerrainRevision::v05([103u8; 32], 0, 1);
    let tile = build_hero_near_field_tile(rev);
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);

    // Place camera at z = -12.0 so z in [0, 8] is inside the 20 m (0.125 m) band while z in [8, 16]
    // crosses into the 20-55 m (0.25 m) band, exercising 0.125 <-> 0.25 <-> 0.5 m transitions!
    let budget = RefinementBudget::near_field_hero(80_000);
    let topo = SurfaceTopology::new(&tile)
        .with_camera([8.0, 4.0, -12.0], None)
        .with_seed(13);

    let (refined, rep) = refine_surface_with_report(&base, &budget, &topo);
    assert_valid_cw_non_degenerate_and_sealed(&refined);
    assert_strictly_hard_edged_voxel_facets(&refined);
    assert!(rep.refined_cells > 0);

    let tj = count_mesh_t_junctions(&refined);
    assert_eq!(
        tj, 0,
        "refined mixed-density mesh must have ZERO interior T-junctions, got {tj}"
    );
}

// ---------------------------------------------------------------------------
// 5. Cross-LOD & Same-LOD Border Stitching (0 Seam Cracks Across All 4 Edges)
// ---------------------------------------------------------------------------

#[test]
fn cross_lod_and_same_lod_border_stitching_zero_cracks_all_four_edges() {
    let rev = TerrainRevision::v05([104u8; 32], 0, 1);

    // 5A. Cross-LOD: 0.125 m-refined LOD 0 (0.5 m tile) <-> LOD 1 (1.0 m tile) across East border
    // with sloping hillside, cliff step, and a multi-span bridge crossing the seam!
    let mut fine_tile = ColumnTile::new(0, 0, 32, 0.5, 0, rev).unwrap();
    let mut coarse_tile = ColumnTile::new(1, 0, 16, 1.0, 1, rev).unwrap();

    for lz in 0..32u32 {
        let wz = (lz as f64 + 0.5) * 0.5;
        let top = if lz < 10 { 8.0 } else { 2.0 + 0.40 * wz };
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
            if (26..32).contains(&lx) && (16..22).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 4.0,
                    top + 5.25,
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
        let top = if lz < 5 { 4.0 } else { 2.0 + 0.40 * wz };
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
            if lx < 4 && (8..11).contains(&lz) {
                let deck = SolidSpan::from_meters(
                    top + 4.0,
                    top + 5.25,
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

    let base_fine = mesh_tile(&fine_tile, 0, &NeighborColumns::none(), None);
    let mut coarse_pkt = mesh_tile(&coarse_tile, 1, &NeighborColumns::none(), None);
    let fine_col_before = base_fine.collider_tris.clone();
    let coarse_col_before = coarse_pkt.collider_tris.clone();

    let budget = RefinementBudget::near_field_hero(80_000);
    let topo = SurfaceTopology::new(&fine_tile)
        .with_camera([14.0, 6.0, 8.0], None)
        .with_seed(55);
    let (mut refined_fine, ref_rep) = refine_surface_with_report(&base_fine, &budget, &topo);
    assert!(ref_rep.refined_cells > 0);
    assert!(ref_rep.finest_voxel_size_m <= 0.126);

    let (st_fine, st_coarse) = stitch_refined_tile_pair(
        &mut refined_fine,
        &fine_tile,
        &mut coarse_pkt,
        &coarse_tile,
        TileEdge::East,
    );
    assert!(
        st_fine.lod_report.clamped_vertices > 0 && st_fine.lod_report.skirt_quads > 0,
        "refined fine tile must clamp slope and emit skirts on 4 m sheer cliff"
    );
    assert_valid_cw_non_degenerate_and_sealed(&refined_fine);
    assert_valid_cw_non_degenerate_and_sealed(&coarse_pkt);
    assert_eq!(refined_fine.collider_tris, fine_col_before);
    assert_eq!(coarse_pkt.collider_tris, coarse_col_before);

    let audit_cross = audit_tile_seam_cracks(
        &refined_fine,
        &fine_tile,
        &coarse_pkt,
        &coarse_tile,
        TileEdge::East,
    );
    eprintln!(
        "[v06_refined_mesher] cross-LOD 0.125m<->1.0m seam audit: cracks={}, t_junc={}, degen={}, coarse_splits={}",
        audit_cross.vertical_crack_count,
        audit_cross.t_junction_count,
        audit_cross.degenerate_border_triangles,
        st_coarse.t_junction_splits
    );
    assert_eq!(audit_cross.vertical_crack_count, 0);
    assert_eq!(audit_cross.t_junction_count, 0);
    assert_eq!(audit_cross.degenerate_border_triangles, 0);
    assert_eq!(audit_cross.non_finite_vertices, 0);

    // 5B. All 4 cardinal edges (`West`, `East`, `North`, `South`): refined 0.125 m center tile
    // stitched cleanly against coarser 1.0 m neighbors via `topology.with_coarse_neighbor` AND
    // audited via `audit_tile_seam_cracks`!
    let mut center_05 = ColumnTile::new(0, 0, 16, 0.5, 0, rev).unwrap();
    for lz in 0..16u32 {
        for lx in 0..16u32 {
            let h = if (lx >= 6 && lx < 10) && (lz >= 6 && lz < 10) {
                7.0
            } else {
                2.0 + 0.15 * f64::from(lx) + 0.12 * f64::from(lz)
            };
            center_05
                .set_column(
                    lx,
                    lz,
                    ColumnSpans::single(
                        SolidSpan::from_meters(
                            0.0,
                            h,
                            ReliefMaterialId::LIMESTONE,
                            OWNER_NATURAL_TERRAIN,
                            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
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
        let mut nbr_1m = ColumnTile::new(tx, tz, 8, 1.0, 1, rev).unwrap();
        let (ox_q, oz_q) = nbr_1m.origin_q().unwrap();
        for lz in 0..8u32 {
            for lx in 0..8u32 {
                let wx = (ox_q.to_meters() + (f64::from(lx) + 0.5) * 1.0).clamp(0.0, 8.0);
                let wz = (oz_q.to_meters() + (f64::from(lz) + 0.5) * 1.0).clamp(0.0, 8.0);
                let h = 2.0 + 0.30 * wx + 0.24 * wz;
                nbr_1m
                    .set_column(
                        lx,
                        lz,
                        ColumnSpans::single(
                            SolidSpan::from_meters(
                                0.0,
                                h,
                                ReliefMaterialId::LIMESTONE,
                                OWNER_NATURAL_TERRAIN,
                                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                            )
                            .unwrap(),
                        )
                        .unwrap(),
                    )
                    .unwrap();
            }
        }

        let base_c = mesh_tile(&center_05, 0, &NeighborColumns::none(), None);
        let mut pkt_n = mesh_tile(&nbr_1m, 1, &NeighborColumns::none(), None);
        let topo_e = SurfaceTopology::new(&center_05)
            .with_camera([4.0, 5.0, 4.0], None)
            .with_coarse_neighbor(edge, &nbr_1m);
        let (mut pkt_c, rep_e) = refine_surface_with_report(&base_c, &budget, &topo_e);
        assert_eq!(rep_e.stitched_edges, 1);

        // Also run conforming split on both sides so cross-tile T-junctions == 0!
        let _ = stitch_refined_border(&mut pkt_n, &nbr_1m, Some(&pkt_c), &center_05, edge.opposite());
        let _ = stitch_refined_border(&mut pkt_c, &center_05, Some(&pkt_n), &nbr_1m, edge);

        assert_valid_cw_non_degenerate_and_sealed(&pkt_c);
        assert_valid_cw_non_degenerate_and_sealed(&pkt_n);
        let audit = audit_tile_seam_cracks(&pkt_c, &center_05, &pkt_n, &nbr_1m, edge);
        assert_eq!(audit.vertical_crack_count, 0, "edge {edge:?} had vertical seam cracks");
        assert_eq!(audit.t_junction_count, 0, "edge {edge:?} had T-junctions");
        assert_eq!(audit.degenerate_border_triangles, 0);
        assert_eq!(audit.non_finite_vertices, 0);
    }

    // 5C. Same-LOD mixed-refinement seam: Tile A refined to 0.125 m meeting Tile B unrefined 0.5 m!
    let mut tile_a = ColumnTile::new(0, 0, 16, 0.5, 0, rev).unwrap();
    let mut tile_b = ColumnTile::new(1, 0, 16, 0.5, 0, rev).unwrap();
    for lz in 0..16u32 {
        let h = if lz < 8 { 6.0 } else { 2.0 };
        for lx in 0..16u32 {
            let span = SolidSpan::from_meters(
                0.0,
                h,
                ReliefMaterialId::LIMESTONE,
                OWNER_NATURAL_TERRAIN,
                SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            )
            .unwrap();
            tile_a.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
            tile_b.set_column(lx, lz, ColumnSpans::single(span).unwrap()).unwrap();
        }
    }
    let nbr_a = NeighborColumns::cardinal(None, Some(&tile_b), None, None);
    let nbr_b = NeighborColumns::cardinal(Some(&tile_a), None, None, None);
    let base_a = mesh_tile(&tile_a, 0, &nbr_a, None);
    let mut pkt_b = mesh_tile(&tile_b, 0, &nbr_b, None);
    let mut pkt_a = refine_surface(
        &base_a,
        &budget,
        &SurfaceTopology::new(&tile_a)
            .with_neighbors(nbr_a)
            .with_camera([4.0, 5.0, 4.0], None),
    );
    let (_, _) = stitch_refined_tile_pair(&mut pkt_a, &tile_a, &mut pkt_b, &tile_b, TileEdge::East);
    assert_valid_cw_non_degenerate_and_sealed(&pkt_a);
    assert_valid_cw_non_degenerate_and_sealed(&pkt_b);
    let same_lod_audit = audit_tile_seam_cracks(&pkt_a, &tile_a, &pkt_b, &tile_b, TileEdge::East);
    assert_eq!(same_lod_audit.vertical_crack_count, 0);
    assert_eq!(same_lod_audit.t_junction_count, 0);
    assert_eq!(same_lod_audit.degenerate_border_triangles, 0);

    // Also verify direct v0.5 `stitch_lod_border_with_report` call still works cleanly on refined packet.
    let mut direct_fine = refine_surface(&base_fine, &budget, &topo);
    let direct_rep =
        stitch_lod_border_with_report(&mut direct_fine, &fine_tile, &coarse_tile, TileEdge::East);
    assert!(direct_rep.clamped_vertices > 0);
    assert_valid_cw_non_degenerate_and_sealed(&direct_fine);
}

// ---------------------------------------------------------------------------
// 6. Strict Deterministic Triangle Budget Compliance & Graceful Degradation
// ---------------------------------------------------------------------------

#[test]
fn deterministic_triangle_budget_compliance_priority_ordering_and_graceful_degradation() {
    let rev = TerrainRevision::v05([105u8; 32], 0, 1);
    let tile = build_hero_near_field_tile(rev);
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);
    let base_tris = base.indices.len() / 3;
    let topo = SurfaceTopology::new(&tile)
        .with_camera([8.0, 5.0, 8.0], None)
        .with_seed(314);

    // 1. Zero budget -> exact passthrough!
    let (z_pkt, z_rep) = refine_surface_with_report(&base, &RefinementBudget::zero_budget(), &topo);
    assert_eq!(z_rep.refined_cells, 0);
    assert_eq!(z_pkt.indices.len() / 3, base_tris);
    assert_eq!(z_pkt.digest, base.digest);

    // 2. Sweep progressive triangle budgets and guarantee HARD ceiling + watertightness at every step!
    let mut prev_tris = base_tris;
    for added in [80usize, 400, 1_500, 5_000, 25_000] {
        let cap = base_tris + added;
        let budget = RefinementBudget::near_field_hero(cap);
        let (pkt1, rep1) = refine_surface_with_report(&base, &budget, &topo);
        let (pkt2, rep2) = refine_surface_with_report(&base, &budget, &topo);

        // Bit-identical determinism!
        assert_eq!(pkt1, pkt2);
        assert_eq!(pkt1.digest, pkt2.digest);
        assert_eq!(rep1, rep2);

        let out_tris = pkt1.indices.len() / 3;
        assert!(
            out_tris <= cap,
            "triangle budget {cap} violated: got {out_tris} (added cap={added})"
        );
        assert!(
            out_tris >= prev_tris || added == 80,
            "larger budget should not reduce triangle count unexpectedly"
        );
        prev_tris = out_tris;

        // Every budget tier remains 100% watertight, hard-edged, <= 2 cm walkable!
        // Whenever refinement had enough budget to run (`refined_cells > 0`), interior T-junctions
        // are sealed completely to 0; ultra-tight budgets that fall back cleanly to the unrefined
        // v0.5 greedy base preserve the base packet intact without truncating triangles.
        assert_valid_cw_non_degenerate_and_sealed(&pkt1);
        assert_strictly_hard_edged_voxel_facets(&pkt1);
        if rep1.refined_cells > 0 {
            assert_eq!(count_mesh_t_junctions(&pkt1), 0);
        } else {
            assert_eq!(pkt1.digest, base.digest);
        }
        assert!(measure_max_walkable_deviation_m(&pkt1, &tile) <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M);

        if added >= 400 {
            assert!(
                rep1.refined_cells > 0,
                "budget with +{added} tris must refine at least one high-error cell"
            );
        }

        if added <= 1_500 {
            assert!(
                rep1.budget_capped_cells > 0 || rep1.downgraded_cells > 0,
                "tight budget {cap} must record capping/downgrading telemetry"
            );
        }
    }
}

// ---------------------------------------------------------------------------
// 7. RockFormationSpec Strata & FeatureEdgeHint Synergy + Screen Error Reduction
// ---------------------------------------------------------------------------

#[test]
fn rock_formation_strata_and_feature_hints_reduce_screen_error_and_respect_geology() {
    let rev = TerrainRevision::v05([106u8; 32], 0, 1);
    let tile = build_hero_near_field_tile(rev);
    let base = mesh_tile(&tile, 0, &NeighborColumns::none(), None);

    let formation = RockFormationSpec {
        id: "south_headland_limestone_scarp".to_string(),
        polygon_xz: vec![[0.0, 9.0], [16.0, 9.0], [16.0, 16.0], [0.0, 16.0]],
        lithology: LithologyId::CoastalCliff,
        strike_deg: 15.0,
        dip_deg: 22.0,
        bedding_interval_m: 0.55,
        joint_spacing_m: [0.85, 1.40],
        joint_azimuths_deg: [40.0, 130.0],
        cliff_massing_scale_m: [3.0, 10.0],
        block_scale_m: [0.6, 2.5],
        notch_scale_m: [0.125, 0.375],
        erosion_strength: 0.78,
        talus_angle_deg: 36.0,
        outcrop_asset_ids: vec!["c8_lnd_basalt_pillar_cluster".to_string()],
    };

    let curb_hint = FeatureEdgeHint {
        kind: BoundaryFeatureKind::StreetCurb,
        polyline_xz: vec![[10.0, 2.0], [10.0, 6.0], [14.0, 6.0]],
        influence_radius_m: 0.75,
        salience_boost_m: 0.35,
    };

    // Place observer 18 m away (near-field hero distance inside the 0-20 m 0.125 m band).
    let budget = RefinementBudget::near_field_hero(80_000);
    let topo_plain = SurfaceTopology::new(&tile)
        .with_camera([8.0, 6.0, -8.0], Some([0.0, -0.1, 1.0]))
        .with_seed(99);
    let topo_geo = SurfaceTopology::new(&tile)
        .with_camera([8.0, 6.0, -8.0], Some([0.0, -0.1, 1.0]))
        .with_rock_formations(std::slice::from_ref(&formation))
        .with_feature_hints(std::slice::from_ref(&curb_hint))
        .with_seed(99);

    let err_field = evaluate_surface_error_field(&budget, &topo_geo);
    assert!(!err_field.is_empty());

    let (pkt_plain, _) = refine_surface_with_report(&base, &budget, &topo_plain);
    let (pkt_geo, rep_geo) = refine_surface_with_report(&base, &budget, &topo_geo);

    assert_valid_cw_non_degenerate_and_sealed(&pkt_geo);
    assert_strictly_hard_edged_voxel_facets(&pkt_geo);
    assert_eq!(count_mesh_t_junctions(&pkt_geo), 0);
    assert_ne!(
        pkt_plain.digest, pkt_geo.digest,
        "RockFormationSpec bedding/joints + FeatureEdgeHint must measurably shape refined relief"
    );

    // Screen-space error MUST drop substantially after adaptive refinement.
    assert!(
        rep_geo.p95_screen_error_after_px < rep_geo.p95_screen_error_before_px * 0.40,
        "expected strong P95 screen-error drop: before={:.2} px -> after={:.2} px",
        rep_geo.p95_screen_error_before_px,
        rep_geo.p95_screen_error_after_px
    );
    assert!(
        rep_geo.max_screen_error_after_px < rep_geo.max_screen_error_before_px,
        "max screen error must decrease after refinement"
    );
}

// ---------------------------------------------------------------------------
// 8. Adversarial Edge Cases: Thin Pillars, Negative Quadrants, NaN Inputs & Material Callbacks
// ---------------------------------------------------------------------------

#[test]
fn adversarial_edge_cases_thin_pillars_negative_quadrants_nan_inputs_and_material_cb() {
    let rev = TerrainRevision::v05([107u8; 32], 0, 1);

    // 8A. Empty tile safety.
    let empty = ColumnTile::new(0, 0, DEFAULT_TILE_CELLS, 0.5, 0, rev).unwrap();
    let empty_base = mesh_tile(&empty, 0, &NeighborColumns::none(), None);
    let empty_ref = refine_surface(
        &empty_base,
        &RefinementBudget::default(),
        &SurfaceTopology::new(&empty),
    );
    assert!(empty_ref.positions.is_empty());
    assert_valid_cw_non_degenerate_and_sealed(&empty_ref);

    // 8B. Thin 1-cell cliff pillar exposed on ALL 4 sides at 0.5 m resolution (anti-self-intersection).
    let mut pillar_tile = ColumnTile::new(0, 0, 8, 0.5, 0, rev).unwrap();
    for lz in 0..8u32 {
        for lx in 0..8u32 {
            let h = if lx == 4 && lz == 4 { 6.0 } else { 1.0 };
            let span = SolidSpan::from_meters(
                0.0,
                h,
                ReliefMaterialId::BASALT,
                OWNER_NATURAL_ARCH,
                SpanFlags::WALKABLE | SpanFlags::ARCH_PILLAR,
            )
            .unwrap();
            pillar_tile
                .set_column(lx, lz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }
    let pillar_base = mesh_tile(&pillar_tile, 0, &NeighborColumns::none(), None);
    let pillar_ref = refine_surface(
        &pillar_base,
        &RefinementBudget::near_field_hero(32_000),
        &SurfaceTopology::new(&pillar_tile).with_camera([2.0, 3.0, 0.0], None),
    );
    assert_valid_cw_non_degenerate_and_sealed(&pillar_ref);
    assert_strictly_hard_edged_voxel_facets(&pillar_ref);
    assert_eq!(count_mesh_t_junctions(&pillar_ref), 0);
    // Verify opposite faces of the 0.5 m pillar (`x in [2.0, 2.5], z in [2.0, 2.5]`) never cross
    // the centerline `x = 2.25` (checking strictly inside the West/East face span `z in (2.13, 2.37)`
    // so perpendicular North/South face cheek walls at `z in [2.0, 2.125]` are not confused with East/West faces).
    for (i, p) in pillar_ref.positions.iter().enumerate() {
        let n = pillar_ref.normals[i];
        if p[1] > 1.2 && p[1] < 5.8 && p[2] > 2.13 && p[2] < 2.37 {
            if n[0] < -0.9 {
                assert!(
                    p[0] <= 2.25 - 1e-4,
                    "West pillar face penetrated centerline at x={}",
                    p[0]
                );
            }
            if n[0] > 0.9 {
                assert!(
                    p[0] >= 2.25 + 1e-4,
                    "East pillar face penetrated centerline at x={}",
                    p[0]
                );
            }
        }
    }

    // 8C. Non-finite (NaN / Inf) budget & camera hardening -> zero NaN, zero panics!
    let mut bad_budget = RefinementBudget::default();
    bad_budget.fov_y_deg = f32::NAN;
    bad_budget.viewport_height_px = f32::INFINITY;
    bad_budget.error_threshold_px = f32::NAN;
    bad_budget.max_walkable_deviation_m = f32::NAN;
    bad_budget.weight_height_step = f32::NEG_INFINITY;
    let bad_topo = SurfaceTopology::new(&pillar_tile)
        .with_camera([f64::NAN, f64::INFINITY, -f64::INFINITY], Some([f32::NAN; 3]));
    let safe_pkt = refine_surface(&pillar_base, &bad_budget, &bad_topo);
    assert_valid_cw_non_degenerate_and_sealed(&safe_pkt);

    // 8D. Negative-quadrant MultiLayerTestFixture world tiles (arch + cross-zero bridge).
    let fixture = MultiLayerTestFixture::build();
    let neg_tile = fixture.world.tiles.get(&(-1, -1)).unwrap();
    let neg_nbrs = NeighborColumns::from_world(&fixture.world, -1, -1);
    let neg_base = mesh_tile(neg_tile, 0, &neg_nbrs, None);
    let neg_ref = refine_surface(
        &neg_base,
        &RefinementBudget::near_field_hero(64_000),
        &SurfaceTopology::new(neg_tile)
            .with_neighbors(neg_nbrs)
            .with_camera([ARCH_CENTER_XZ[0], 3.0, ARCH_CENTER_XZ[1] + 6.0], None),
    );
    assert_valid_cw_non_degenerate_and_sealed(&neg_ref);
    assert_eq!(count_mesh_t_junctions(&neg_ref), 0);
    assert!(measure_max_walkable_deviation_m(&neg_ref, neg_tile) <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M);

    let west_tile = fixture.world.tiles.get(&(-1, 0)).unwrap();
    let east_tile = fixture.world.tiles.get(&(0, 0)).unwrap();
    let west_nbrs = NeighborColumns::from_world(&fixture.world, -1, 0);
    let east_nbrs = NeighborColumns::from_world(&fixture.world, 0, 0);
    let west_base = mesh_tile(west_tile, 0, &west_nbrs, None);
    let east_base = mesh_tile(east_tile, 0, &east_nbrs, None);
    let mut west_ref = refine_surface(
        &west_base,
        &RefinementBudget::near_field_hero(64_000),
        &SurfaceTopology::new(west_tile)
            .with_neighbors(west_nbrs)
            .with_camera([BRIDGE_NEG_XZ[0], 8.0, BRIDGE_NEG_XZ[1] + 5.0], None),
    );
    let mut east_ref = refine_surface(
        &east_base,
        &RefinementBudget::near_field_hero(64_000),
        &SurfaceTopology::new(east_tile)
            .with_neighbors(east_nbrs)
            .with_camera([BRIDGE_POS_XZ[0], 8.0, BRIDGE_POS_XZ[1] + 5.0], None),
    );
    let _ = stitch_refined_tile_pair(
        &mut west_ref,
        west_tile,
        &mut east_ref,
        east_tile,
        TileEdge::East,
    );
    let cross_zero_audit =
        audit_tile_seam_cracks(&west_ref, west_tile, &east_ref, east_tile, TileEdge::East);
    assert_eq!(cross_zero_audit.vertical_crack_count, 0);
    assert_eq!(cross_zero_audit.t_junction_count, 0);

    // 8E. Custom `material_fn` preservation (both inherited from `base` and via `mesh_tile_refined`).
    let custom_cb = |_wx: f64, _wy: f64, _wz: f64, _mat: ReliefMaterialId| SurfaceMaterialSample {
        lithology: LithologyId::Granite,
        wetness: 0.72,
        macro_slope_rad: 0.5,
        soil_depth_m: 0.4,
        exposure: 0.8,
        curvature: 0.0,
        strata_phase: 0.25,
        weights: [0.6, 0.2, 0.1, 0.1],
        custom0: [0.0; 4],
        custom1: [0.0; 4],
    };
    let (convenience_pkt, _, conv_rep) = mesh_tile_refined(
        &pillar_tile,
        0,
        &NeighborColumns::none(),
        Some(&custom_cb),
        MesherOptions::default(),
        &RefinementBudget::near_field_hero(32_000),
        Some(RefinementCamera {
            position_xyz: [2.0, 3.0, 0.0],
            forward_xyz: None,
        }),
    );
    assert!(conv_rep.refined_cells > 0);
    assert_valid_cw_non_degenerate_and_sealed(&convenience_pkt);
    for c0 in &convenience_pkt.custom0 {
        assert!((c0[1] - 0.72).abs() < 1e-3, "custom wetness must survive refinement");
    }

    // Also verify inheritance when `topology.material_fn` is None on a custom-material base packet.
    let base_custom = mesh_tile(&pillar_tile, 0, &NeighborColumns::none(), Some(&custom_cb));
    let inherited_ref = refine_surface(
        &base_custom,
        &RefinementBudget::near_field_hero(32_000),
        &SurfaceTopology::new(&pillar_tile).with_camera([2.0, 3.0, 0.0], None),
    );
    assert_valid_cw_non_degenerate_and_sealed(&inherited_ref);
    for c0 in &inherited_ref.custom0 {
        assert!(
            (c0[1] - 0.72).abs() < 1e-3,
            "inherited custom0 wetness must survive refinement even when topology.material_fn is None"
        );
    }
}
