//! WP-050-I (`稀疏三维占据`) & Wave-2 Mandatory Exit Gate Verification Suite.
//!
//! Runs the REAL end-to-end v0.5.0 pipeline on the REAL `godot/data/capital_relief_v05.json`:
//! `parse_relief_site_plan_v05 -> OrographyField -> solve_basin -> solve_streets -> solve_parcels -> build_columns`
//! AND verifies `WP-050-J` (`mesher::mesh_tile` & `stitch::stitch_lod_border`) DIRECTLY on the
//! REAL `build_columns(...)` output (zero synthetic mock-only coverage).

use seed_core::relief::columns::{
    TerrainEditOp, analyze_column_tile, apply_terrain_edits_to_tile, build_columns,
    build_columns_with_context, edit_intrudes_protected, measure_arch_clearance,
    parse_relief_site_plan_v05,
};
use seed_core::relief::density::{
    ArchKind, DensityContext, build_density_context, sample_density_3d,
};
use seed_core::relief::mesher::{NeighborColumns, mesh_tile, mesh_tile_with_options, MesherOptions};
use seed_core::relief::orography::OrographyField;
use seed_core::relief::parcels::solve_parcels;
use seed_core::relief::stitch::{TileEdge, stitch_lod_border_with_report};
use seed_core::relief::streets::solve_streets;
use seed_core::relief::watershed::{solve_basin, solve_macro_watershed};
use seed_core::relief::{
    BasinBoundary, BasinTile, ColumnTile, MIN_ARCH_CLEARANCE_Q, MIN_ARCH_ROOF_THICKNESS_Q,
    MIN_ARCH_WIDTH_Q, MacroField, MeshPacket, ParcelSolution, Q, ReliefMaterialId, ReliefSitePlan,
    SpanFlags, SparseColumnWorld, StreetGraph, SurfaceQuery, TerrainRevision, meters_to_q,
};

const REAL_PILOT_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const CANONICAL_SEED: u64 = 202_604;

// ---------------------------------------------------------------------------
// Shared Real-Pipeline Harness & Geometry Helpers
// ---------------------------------------------------------------------------

struct RealPilotPipeline {
    plan: ReliefSitePlan,
    revision: TerrainRevision,
    field: OrographyField,
    macro_basin: BasinTile,
    streets: StreetGraph,
    parcels: ParcelSolution,
    density_ctx: DensityContext,
}

impl RealPilotPipeline {
    fn build(seed: u64) -> Self {
        let plan = parse_relief_site_plan_v05(REAL_PILOT_JSON)
            .expect("real godot/data/capital_relief_v05.json must parse and validate cleanly");
        let revision = plan.make_revision(0, 1);
        let field = OrographyField::new(seed, plan.clone());

        // Run REAL WP-050-E macro watershed covering [-1024, 0) x [-1024, 0) at 8 m (128x128),
        // AND verify direct `solve_basin` on the Hydro-Mill pilot quadrant.
        let macro_ws = solve_macro_watershed(-1, -1, &[], &field, &plan);
        macro_ws
            .to_solve_result()
            .verify_monotone_acyclic()
            .expect("real macro watershed must be 100% monotone and acyclic");

        // Also invoke `solve_basin` directly as required by the Wave-2 pipeline trace.
        let pilot_outlet = BasinBoundary {
            id: "ws_west_gorge_natural_ravine".to_string(),
            cell_x: -56,
            cell_z: -39,
            elevation_m: 0.0,
            inflow_accum: 0.0,
            is_outlet: true,
        };
        let sub_basin = solve_basin(-2, -2, 8.0, 32, &pilot_outlet, &field, &plan);
        assert_eq!(sub_basin.width, 32);

        // Run REAL WP-050-G street solver on the real pilot road graph.
        let streets = solve_streets(&plan, &field);
        assert!(
            streets.edges.len() >= 40,
            "expected full real pilot road graph, got {} edges",
            streets.edges.len()
        );

        // Run REAL WP-050-F parcel solver on the real pilot parcels.
        let parcels = solve_parcels(&plan, &field, &streets);
        assert!(
            parcels.parcels.len() >= 25,
            "expected solved real pilot parcels, got {}",
            parcels.parcels.len()
        );

        let density_ctx = build_density_context(seed, &plan, Some(&streets));

        Self {
            plan,
            revision,
            field,
            macro_basin: macro_ws.tile,
            streets,
            parcels,
            density_ctx,
        }
    }

    fn build_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        cell_size_m: f64,
        cells_per_side: u32,
        lod: u8,
        edits: &[TerrainEditOp],
    ) -> ColumnTile {
        let tile = build_columns_with_context(
            tile_x,
            tile_z,
            cell_size_m,
            cells_per_side,
            lod,
            &self.field,
            Some(&self.macro_basin),
            Some(&self.parcels),
            Some(&self.streets),
            edits,
            &self.plan,
            &self.density_ctx,
            self.revision,
        );
        tile.validate()
            .expect("every built ColumnTile must satisfy strict span invariants");
        tile
    }
}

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

fn assert_valid_mesh_packet_cw(pkt: &MeshPacket, label: &str) {
    pkt.validate_geometry()
        .unwrap_or_else(|e| panic!("{label}: validate_geometry failed: {e}"));
    pkt.verify_digest()
        .unwrap_or_else(|e| panic!("{label}: verify_digest failed: {e}"));
    assert!(
        !pkt.indices.is_empty(),
        "{label}: expected non-empty visual triangles"
    );
    assert!(
        !pkt.collider_tris.is_empty(),
        "{label}: expected non-empty collider triangles"
    );

    for (ti, tri) in pkt.indices.chunks_exact(3).enumerate() {
        let p0 = pkt.positions[tri[0] as usize];
        let p1 = pkt.positions[tri[1] as usize];
        let p2 = pkt.positions[tri[2] as usize];
        let n0 = pkt.normals[tri[0] as usize];
        let cw_n = cross3(sub3(p2, p0), sub3(p1, p0));
        let len_sq = dot3(cw_n, cw_n);
        assert!(
            len_sq > 1e-10,
            "{label}: triangle {ti} is degenerate: {p0:?}, {p1:?}, {p2:?}"
        );
        let align = dot3(cw_n, n0);
        assert!(
            align > 0.0,
            "{label}: triangle {ti} violates Godot CW winding (align={align})"
        );
    }
}

/// Intersect a vertical line at local `(lx, lz)` with triangle `[a, b, c]`.
/// Returns `Some((y, ny_sign))` where `ny_sign > 0` for upward `+Y` faces and `< 0` for `-Y` ceilings.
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
    let eps = -1e-4;
    if u >= eps && v >= eps && w >= eps {
        let y = w * a[1] + u * b[1] + v * c[1];
        let cw_n = cross3(sub3(c, a), sub3(b, a));
        Some((y, cw_n[1]))
    } else {
        None
    }
}

fn raycast_collider_y(pkt: &MeshPacket, local_x: f32, local_z: f32) -> Vec<(f32, bool)> {
    let mut hits: Vec<(f32, bool)> = Vec::new();
    for tri in pkt.collider_tris.chunks_exact(3) {
        if let Some((y, ny)) = intersect_vertical_tri(local_x, local_z, tri[0], tri[1], tri[2]) {
            hits.push((y, ny > 0.0));
        }
    }
    hits.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
    let mut dedup: Vec<(f32, bool)> = Vec::with_capacity(hits.len());
    for h in hits {
        if let Some(last) = dedup.last() {
            if last.1 == h.1 && (last.0 - h.0).abs() <= 1e-3 {
                continue;
            }
        }
        dedup.push(h);
    }
    dedup
}

fn count_underside_triangles(pkt: &MeshPacket) -> usize {
    pkt.indices
        .chunks_exact(3)
        .filter(|tri| pkt.normals[tri[0] as usize][1] < -0.5)
        .count()
}

// ---------------------------------------------------------------------------
// Test 1: REAL `capital_relief_v05.json` End-to-End Pipeline & Arch Verification
// ---------------------------------------------------------------------------

#[test]
fn real_pilot_pipeline_arch_south_bluff_sea_gate_and_vaulted_passages() {
    let pipe = RealPilotPipeline::build(CANONICAL_SEED);

    // Verify real JSON loaded all authored Hydro-Mill pilot structures.
    assert_eq!(pipe.plan.protected_volumes.len(), 18);
    assert_eq!(pipe.plan.cliff_edges.len(), 10);
    assert_eq!(pipe.plan.parcels.len(), 33);

    // Locate explicit `arch_south_bluff_sea_gate`, masonry vaults, procedural headland arch, and sea-caves.
    let sea_gate = pipe
        .density_ctx
        .arches
        .iter()
        .find(|a| a.id == "arch_south_bluff_sea_gate")
        .expect("arch_south_bluff_sea_gate must be extracted from real capital_relief_v05.json");
    assert_eq!(sea_gate.kind, ArchKind::NaturalRockArch);
    assert!(
        pipe.density_ctx
            .arches
            .iter()
            .any(|a| a.id == "pass_east_arcade_undercroft"),
        "pass_east_arcade_undercroft must be extracted"
    );
    assert!(
        pipe.density_ctx
            .arches
            .iter()
            .any(|a| a.id == "pass_guild_bridge_vault"),
        "pass_guild_bridge_vault must be extracted"
    );
    assert!(
        pipe.density_ctx
            .arches
            .iter()
            .any(|a| a.id.starts_with("proc_headland_arch_")),
        "at least one deterministic procedural coastal headland arch must be synthesized"
    );
    assert!(
        !pipe.density_ctx.sea_caves.is_empty(),
        "at least one shallow coastal sea-cave must be synthesized"
    );

    // Build BOTH tiles straddling `arch_south_bluff_sea_gate` (`x=-334..-314, z=-392..-386`)
    // at 0.5 m hero LOD 0 (`64x64 = 32 m`):
    //   tile (-11, -13): x in [-352, -320), z in [-416, -384)
    //   tile (-10, -13): x in [-320, -288), z in [-416, -384)
    // Verify `build_columns` free entry point produces bit-exact identical digest to `build_columns_with_context`.
    let tile_arch_w = build_columns(
        -11,
        -13,
        0.5,
        64,
        0,
        &pipe.field,
        Some(&pipe.macro_basin),
        Some(&pipe.parcels),
        Some(&pipe.streets),
        &[],
        &pipe.plan,
        pipe.revision,
    );
    let tile_arch_w_cached = pipe.build_tile(-11, -13, 0.5, 64, 0, &[]);
    assert_eq!(
        tile_arch_w.canonical_digest(),
        tile_arch_w_cached.canonical_digest(),
        "build_columns and build_columns_with_context must be bit-exact identical"
    );
    let tile_arch_e = pipe.build_tile(-10, -13, 0.5, 64, 0, &[]);

    let mut arch_world = SparseColumnWorld::new(0.5, 64, pipe.revision).expect("valid world");
    arch_world.tiles.insert((-11, -13), tile_arch_w.clone());
    arch_world.tiles.insert((-10, -13), tile_arch_e.clone());

    // Measure `arch_south_bluff_sea_gate` across the full real multi-tile SparseColumnWorld!
    let report = measure_arch_clearance(&arch_world, sea_gate, 0.5);
    assert!(
        report.multi_span_cells >= 40,
        "arch_south_bluff_sea_gate must produce rich multi-span aperture columns (got {})",
        report.multi_span_cells
    );
    assert!(
        report.min_clearance_q >= MIN_ARCH_CLEARANCE_Q,
        "arch vertical clearance {} Q must be >= 6000 Q (3.0 m)",
        report.min_clearance_q.0
    );
    assert!(
        meters_to_q(report.measured_clear_width_m).unwrap() >= MIN_ARCH_WIDTH_Q,
        "arch clear width {:.2} m must be >= 4.0 m (MIN_ARCH_WIDTH_Q = 8000)",
        report.measured_clear_width_m
    );
    assert!(
        report.min_roof_thickness_q >= MIN_ARCH_ROOF_THICKNESS_Q,
        "arch walkable roof thickness {} Q must be >= 4000 Q (2.0 m)",
        report.min_roof_thickness_q.0
    );
    assert_eq!(
        report.wrong_snap_up_count, 0,
        "ZERO wrong snap-up permitted when walking underneath arch_south_bluff_sea_gate"
    );

    // Explicit direct walk-under vs walk-over check at arch crown `(-324.0, -389.0)`:
    let spans_crown = arch_world.spans_at(-324.0, -389.0);
    assert!(
        spans_crown.len() >= 2,
        "arch crown (-324, -389) must have >= 2 spans (floor + roof), got {}",
        spans_crown.len()
    );
    assert!(SpanFlags::has(spans_crown[0].flags, SpanFlags::CAVE_FLOOR | SpanFlags::WALKABLE));
    assert!(SpanFlags::has(spans_crown[1].flags, SpanFlags::OVERHANG_ROOF | SpanFlags::WALKABLE));

    let under_hit = arch_world
        .support_below(-324.0, 16.5, -389.0, 4.0, 2.0)
        .expect("walking under arch_south_bluff_sea_gate must find lower floor");
    assert!(
        (under_hit.y_m() - 15.0).abs() <= 0.30,
        "under-arch support_below must return lower floor y~=15.0m (NOT snap up to 22.5m), got {:.3}m",
        under_hit.y_m()
    );
    assert!(
        under_hit.clearance_above_q >= MIN_ARCH_CLEARANCE_Q,
        "under-arch headroom {} Q must be >= 3.0 m",
        under_hit.clearance_above_q.0
    );

    let over_hit = arch_world
        .support_below(-324.0, 24.0, -389.0, 4.0, 2.0)
        .expect("walking on top of arch_south_bluff_sea_gate must find walkable rock roof");
    assert!(
        (over_hit.y_m() - 22.5).abs() <= 0.30,
        "over-arch support_below must return upper roof y~=22.5m, got {:.3}m",
        over_hit.y_m()
    );
    assert_eq!(over_hit.clearance_above_q, Q::MAX, "roof top is open to the sky");

    // Verify grounded solid abutment pillars flank the arch on north & south (`perp_d ~ 4.0 m`).
    let pillar_n = arch_world.spans_at(-325.2, -393.0);
    let pillar_s = arch_world.spans_at(-322.8, -385.0);
    assert_eq!(pillar_n.len(), 1, "north arch pillar must be continuous solid rock");
    assert_eq!(pillar_s.len(), 1, "south arch pillar must be continuous solid rock");
    assert!(SpanFlags::has(pillar_n[0].flags, SpanFlags::ARCH_PILLAR));
    assert!(SpanFlags::has(pillar_s[0].flags, SpanFlags::ARCH_PILLAR));

    // Also verify Vaulted Passageway 1 (`pass_east_arcade_undercroft`, center (-228, 34..42, -492))
    // in tile (-8, -16) at 1.0 m (`x in [-256, -224), z in [-512, -480)`):
    let vault1_spec = pipe
        .density_ctx
        .arches
        .iter()
        .find(|a| a.id == "pass_east_arcade_undercroft")
        .unwrap();
    let tile_v1_w = pipe.build_tile(-8, -16, 1.0, 32, 1, &[]);
    let tile_v1_e = pipe.build_tile(-7, -16, 1.0, 32, 1, &[]);
    let mut v1_world = SparseColumnWorld::new(1.0, 32, pipe.revision).unwrap();
    v1_world.tiles.insert((-8, -16), tile_v1_w);
    v1_world.tiles.insert((-7, -16), tile_v1_e);
    let v1_rep = measure_arch_clearance(&v1_world, vault1_spec, 1.0);
    assert!(v1_rep.multi_span_cells >= 10);
    assert!(v1_rep.min_clearance_q >= MIN_ARCH_CLEARANCE_Q);
    assert!(v1_rep.min_roof_thickness_q >= MIN_ARCH_ROOF_THICKNESS_Q);
    assert_eq!(v1_rep.wrong_snap_up_count, 0);

    // Verify a deterministic coastal sea-cave has walkable CAVE_FLOOR + solid OVERHANG_ROOF.
    let cave = &pipe.density_ctx.sea_caves[0];
    let probe_cx = cave.mouth_xyz[0] + cave.inward_dir_xz[0] * (cave.depth_m * 0.45);
    let probe_cz = cave.mouth_xyz[2] + cave.inward_dir_xz[1] * (cave.depth_m * 0.45);
    let cave_tx = (probe_cx / 32.0).floor() as i32;
    let cave_tz = (probe_cz / 32.0).floor() as i32;
    let cave_tile = pipe.build_tile(cave_tx, cave_tz, 1.0, 32, 1, &[]);
    let cave_spans = cave_tile.spans_at(probe_cx, probe_cz);
    assert!(
        cave_spans.len() >= 2,
        "coastal sea-cave '{}' interior ({probe_cx:.1}, {probe_cz:.1}) must have floor + overhead rock roof spans",
        cave.id
    );
    assert!(SpanFlags::has(cave_spans[0].flags, SpanFlags::CAVE_FLOOR | SpanFlags::WALKABLE));
    assert!(SpanFlags::has(cave_spans[1].flags, SpanFlags::OVERHANG_ROOF));

    eprintln!(
        "[WP-050-I Arch Gate] arch_south_bluff_sea_gate: multi_span_cells={}, clearance={:.2}..{:.2}m, width={:.2}m, roof={:.2}..{:.2}m, floor_hit={:?}m, roof_hit={:?}m, wrong_snap_up={}",
        report.multi_span_cells,
        report.min_clearance_q.to_meters(),
        report.max_clearance_q.to_meters(),
        report.measured_clear_width_m,
        report.min_roof_thickness_q.to_meters(),
        report.max_roof_thickness_q.to_meters(),
        report.lower_floor_hit_m,
        report.upper_roof_hit_m,
        report.wrong_snap_up_count,
    );
}

// ---------------------------------------------------------------------------
// Test 2: Real South Bluff 3D Overhangs + Real `WP-050-J` `mesher::mesh_tile`
//         Verification (`-Y` Undersides & Collider Arch Clearance)
// ---------------------------------------------------------------------------

#[test]
fn real_south_cliff_overhangs_and_mesher_undersides_and_arch_collider() {
    let pipe = RealPilotPipeline::build(CANONICAL_SEED);

    // 1. South-West Headland Cliff Overhang Tile (`cliff_south_west_headland_drop`):
    //    tile (-14, -14) @ 1.0 m -> x in [-448, -416), z in [-448, -416)
    //    tile (-13, -13) @ 1.0 m -> x in [-416, -384), z in [-416, -384)
    let cliff_tile_nw = pipe.build_tile(-14, -14, 1.0, 32, 1, &[]);
    let cliff_tile_se = pipe.build_tile(-13, -13, 1.0, 32, 1, &[]);
    let stats_nw = analyze_column_tile(&cliff_tile_nw);
    let stats_se = analyze_column_tile(&cliff_tile_se);

    assert!(
        stats_nw.overhang_roof_columns + stats_se.overhang_roof_columns >= 40,
        "south coastal headland cliff must produce real 3D overhangs (got nw={}, se={})",
        stats_nw.overhang_roof_columns,
        stats_se.overhang_roof_columns
    );

    // Verify horizontal overhang undercut depth is genuinely in 1.5..=6.0 m across cross-sections
    // and every overhang caprock roof is >= 2.0 m thick!
    let mut max_overhang_run_cells = 0usize;
    for lz in 0..cliff_tile_nw.tile_cells {
        let mut run = 0usize;
        for lx in 0..cliff_tile_nw.tile_cells {
            if let Some(col) = cliff_tile_nw.get_column(lx, lz) {
                if col.len() >= 2
                    && SpanFlags::has(col.spans()[1].flags, SpanFlags::OVERHANG_ROOF)
                {
                    assert!(
                        col.spans()[1].thickness_q() >= MIN_ARCH_ROOF_THICKNESS_Q,
                        "overhang caprock roof must be >= 2.0 m thick"
                    );
                    run += 1;
                    max_overhang_run_cells = max_overhang_run_cells.max(run);
                } else {
                    run = 0;
                }
            }
        }
    }
    assert!(
        max_overhang_run_cells >= 2,
        "south cliff overhang horizontal undercut must reach >= 1.5-2.0 m (got {max_overhang_run_cells} m)"
    );

    // Run REAL `WP-050-J` `mesher::mesh_tile_with_options` on the REAL south cliff overhang tile!
    let (cliff_pkt, cliff_mstats) = mesh_tile_with_options(
        &cliff_tile_nw,
        1,
        &NeighborColumns::none(),
        None,
        MesherOptions::default(),
    );
    assert_valid_mesh_packet_cw(&cliff_pkt, "south_cliff_overhang_tile");
    let cliff_undersides = count_underside_triangles(&cliff_pkt);
    assert!(
        cliff_undersides >= 20,
        "mesher::mesh_tile must emit real -Y underside ceiling triangles on south cliff overhangs (got {cliff_undersides})"
    );
    assert!(
        cliff_mstats.merged_bottom_quads > 0 && cliff_mstats.visual_triangles > 0,
        "mesher stats must reflect merged underside quads on real cliff overhangs"
    );
    assert_eq!(
        cliff_mstats.visual_triangles, cliff_mstats.collider_triangles,
        "single-source-of-truth visual and collider triangle counts must match"
    );

    // 2. Run REAL `WP-050-J` `mesher::mesh_tile` on the REAL `arch_south_bluff_sea_gate` hero tile!
    //    tile (-11, -13) @ 0.5 m (64x64): x in [-352, -320), z in [-416, -384)
    //    Contains arch crown `(-324.0, -389.0)` at local `(lx_m = 28.0, lz_m = 27.0)`!
    let arch_tile_w = pipe.build_tile(-11, -13, 0.5, 64, 0, &[]);
    let arch_tile_e = pipe.build_tile(-10, -13, 0.5, 64, 0, &[]);
    let (arch_pkt, arch_mstats) = mesh_tile_with_options(
        &arch_tile_w,
        0,
        &NeighborColumns::cardinal(None, Some(&arch_tile_e), None, None),
        None,
        MesherOptions::default(),
    );
    assert_valid_mesh_packet_cw(&arch_pkt, "real_arch_south_bluff_sea_gate_tile");
    let arch_undersides = count_underside_triangles(&arch_pkt);
    assert!(
        arch_undersides >= 40,
        "arch tile must emit real -Y vault underside triangles (got {arch_undersides})"
    );
    assert!(
        arch_mstats.reduction_ratio() > 0.10,
        "greedy mesher must merge coplanar quads on real diagonal cliff/arch tile (got {:.1}%)",
        arch_mstats.reduction_ratio() * 100.0
    );

    // Also mesh a terraced Hydro-Mill hillside parcel/street tile to verify strong greedy reduction
    // on urban micro-terraces alongside rugged cliffs.
    let mill_tile = pipe.build_tile(-11, -15, 1.0, 32, 1, &[]);
    let (mill_pkt, mill_mstats) = mesh_tile_with_options(
        &mill_tile,
        1,
        &NeighborColumns::none(),
        None,
        MesherOptions::default(),
    );
    assert_valid_mesh_packet_cw(&mill_pkt, "real_hydromill_terrace_tile");
    assert!(
        mill_mstats.reduction_ratio() > 0.35,
        "greedy mesher should achieve >35% reduction on terraced hillside tile (got {:.1}%)",
        mill_mstats.reduction_ratio() * 100.0
    );

    // Raycast `arch_pkt.collider_tris` vertically right through the arch crown `(-324.0, -389.0)`:
    // tile origin is `(-352.0, -416.0)` -> local coords `(28.25, 27.25)`.
    let collider_hits = raycast_collider_y(&arch_pkt, 28.25, 27.25);
    assert!(
        collider_hits.len() >= 3,
        "arch crown collider must have floor (+Y), vault ceiling (-Y), and roof (+Y); got {collider_hits:?}"
    );
    let floor_hit = collider_hits
        .iter()
        .find(|&&(y, is_top)| is_top && (y - 15.0).abs() <= 0.35)
        .expect("collider must have walkable arch floor near y=15.0m");
    let ceiling_hit = collider_hits
        .iter()
        .find(|&&(y, is_top)| !is_top && y >= 18.0 && y <= 20.5)
        .expect("collider must have arch vault underside ceiling near y=19.5m");
    let roof_hit = collider_hits
        .iter()
        .find(|&&(y, is_top)| is_top && (y - 22.5).abs() <= 0.35)
        .expect("collider must have walkable arch roof near y=22.5m");

    let collider_clear_h = ceiling_hit.0 - floor_hit.0;
    let collider_roof_t = roof_hit.0 - ceiling_hit.0;
    assert!(
        collider_clear_h >= 3.0,
        "real collider arch clearance {:.2} m must be >= 3.0 m",
        collider_clear_h
    );
    assert!(
        collider_roof_t >= 2.0,
        "real collider arch roof thickness {:.2} m must be >= 2.0 m",
        collider_roof_t
    );
    // Ensure ZERO collider obstruction anywhere inside the open tunnel air `(floor + 0.1, ceiling - 0.1)`.
    let blocked = collider_hits
        .iter()
        .any(|&(y, _)| y > floor_hit.0 + 0.1 && y < ceiling_hit.0 - 0.1);
    assert!(!blocked, "open arch passage must have ZERO internal collider obstruction");

    eprintln!(
        "[WP-050-I x WP-050-J Real Mesher Gate] cliff_overhang: tris={}, undersides={}, reduction={:.1}%, max_undercut_run={}m; arch_tile_0.5m: tris={}, undersides={}, reduction={:.1}%, collider_clear={:.2}m, collider_roof={:.2}m; mill_terrace_1.0m: tris={}, reduction={:.1}%",
        cliff_mstats.visual_triangles,
        cliff_undersides,
        cliff_mstats.reduction_ratio() * 100.0,
        max_overhang_run_cells,
        arch_mstats.visual_triangles,
        arch_undersides,
        arch_mstats.reduction_ratio() * 100.0,
        collider_clear_h,
        collider_roof_t,
        mill_mstats.visual_triangles,
        mill_mstats.reduction_ratio() * 100.0,
    );
}

// ---------------------------------------------------------------------------
// Test 3: Real `stitch::stitch_lod_border` (`0.5 m <-> 1.0 m`) Across Real Arch & Cliff
// ---------------------------------------------------------------------------

#[test]
fn real_lod_border_stitch_half_meter_to_one_meter_zero_cracks() {
    let pipe = RealPilotPipeline::build(CANONICAL_SEED);

    // Fine hero tile (-11, -13) @ 0.5 m (64x64 -> x in [-352, -320), z in [-416, -384))
    // adjacent to Coarse near tile (-10, -13) @ 1.0 m (32x32 -> x in [-320, -288), z in [-416, -384)).
    // Both share the exact 32 m boundary plane `x = -320.0` cutting RIGHT THROUGH `arch_south_bluff_sea_gate`
    // and the south coastal bluff!
    let fine_tile = pipe.build_tile(-11, -13, 0.5, 64, 0, &[]);
    let coarse_tile = pipe.build_tile(-10, -13, 1.0, 32, 1, &[]);

    let mut fine_pkt = mesh_tile(
        &fine_tile,
        0,
        &NeighborColumns::cardinal(None, Some(&coarse_tile), None, None),
        None,
    );
    let coarse_pkt = mesh_tile(
        &coarse_tile,
        1,
        &NeighborColumns::cardinal(Some(&fine_tile), None, None, None),
        None,
    );

    assert_valid_mesh_packet_cw(&fine_pkt, "pre_stitch_fine_0.5m");
    assert_valid_mesh_packet_cw(&coarse_pkt, "coarse_1.0m");

    let collider_before = fine_pkt.collider_tris.clone();
    let stitch_report =
        stitch_lod_border_with_report(&mut fine_pkt, &fine_tile, &coarse_tile, TileEdge::East);

    assert_valid_mesh_packet_cw(&fine_pkt, "post_stitch_fine_0.5m");
    assert_eq!(
        fine_pkt.collider_tris, collider_before,
        "LOD border stitching MUST NEVER mutate collider_tris"
    );

    // Verify ZERO crack seams along the `x = 32.0` (`world x = -320.0`) East border:
    // Every fine border cell's exposed top surface at `x = 32.0 - 1e-3` either aligns with the
    // adjacent coarse cell top within tolerance OR is closed by a vertical wall/skirt on `x = 32.0`!
    let mut border_walls_by_cell: Vec<Vec<(f32, f32)>> = vec![Vec::new(); 64];
    for tri in fine_pkt.indices.chunks_exact(3) {
        let p0 = fine_pkt.positions[tri[0] as usize];
        let p1 = fine_pkt.positions[tri[1] as usize];
        let p2 = fine_pkt.positions[tri[2] as usize];
        if (p0[0] - 32.0).abs() <= 1e-3
            && (p1[0] - 32.0).abs() <= 1e-3
            && (p2[0] - 32.0).abs() <= 1e-3
        {
            let z_min = p0[2].min(p1[2]).min(p2[2]);
            let z_max = p0[2].max(p1[2]).max(p2[2]);
            let y_min = p0[1].min(p1[1]).min(p2[1]);
            let y_max = p0[1].max(p1[1]).max(p2[1]);
            if y_max - y_min > 1e-4 && z_max - z_min > 1e-4 {
                let i0 = ((z_min / 0.5).floor() as isize).clamp(0, 63) as usize;
                let i1 = (((z_max - 1e-4) / 0.5).floor() as isize).clamp(0, 63) as usize;
                for cell in &mut border_walls_by_cell[i0..=i1] {
                    cell.push((y_min, y_max));
                }
            }
        }
    }

    let mut open_crack_cells = 0usize;
    for lz in 0..64u32 {
        let fine_col = fine_tile.get_column(63, lz).expect("fine border col");
        let coarse_col = coarse_tile
            .get_column(0, lz / 2)
            .expect("coarse border col");
        let fine_top = fine_col.spans().last().unwrap().hi_q.to_meters_f32();
        let coarse_top = coarse_col.spans().last().unwrap().hi_q.to_meters_f32();
        if fine_top > coarse_top + 0.05 {
            // Check whether border vertices were clamped down OR covered by a vertical border wall/skirt.
            let covered = border_walls_by_cell[lz as usize]
                .iter()
                .any(|&(lo, hi)| lo <= coarse_top + 0.1 && hi >= fine_top - 0.1);
            let z_mid = (lz as f32 + 0.5) * 0.5;
            let clamped = fine_pkt.indices.chunks_exact(3).any(|tri| {
                let a = fine_pkt.positions[tri[0] as usize];
                let b = fine_pkt.positions[tri[1] as usize];
                let c = fine_pkt.positions[tri[2] as usize];
                if let Some((y, ny)) = intersect_vertical_tri(31.99, z_mid, a, b, c) {
                    ny > 0.0 && (y - coarse_top).abs() <= 0.12
                } else {
                    false
                }
            });
            if !covered && !clamped {
                open_crack_cells += 1;
            }
        }
    }
    assert_eq!(
        open_crack_cells, 0,
        "real 0.5 m <-> 1.0 m stitched border must have ZERO open crack seams"
    );

    // Also verify all 4 LOD tiers (`0.5 m`, `1.0 m`, `2.0 m`, `4.0 m`) build and validate cleanly!
    let lod2_tile = pipe.build_tile(-11, -13, 2.0, 16, 2, &[]);
    let lod3_tile = pipe.build_tile(-11, -13, 4.0, 8, 3, &[]);
    let lod2_pkt = mesh_tile(&lod2_tile, 2, &NeighborColumns::none(), None);
    let lod3_pkt = mesh_tile(&lod3_tile, 3, &NeighborColumns::none(), None);
    assert_valid_mesh_packet_cw(&lod2_pkt, "real_lod2_2m");
    assert_valid_mesh_packet_cw(&lod3_pkt, "real_lod3_4m");

    eprintln!(
        "[WP-050-I LOD Stitch Gate] 0.5m<->1.0m stitch: split={}, clamped={}, skirts={}, closures={}, cracks=0",
        stitch_report.split_triangles,
        stitch_report.clamped_vertices,
        stitch_report.skirt_quads,
        stitch_report.closure_triangles,
    );
}

// ---------------------------------------------------------------------------
// Test 4: Strict Protected-Volume Lock, Hydro-Mill Bridges & `TerrainEditOp`
// ---------------------------------------------------------------------------

#[test]
fn strict_protected_volume_lock_and_terrain_edit_rejection_and_valid_carving() {
    let pipe = RealPilotPipeline::build(CANONICAL_SEED);

    // Build Hydro-Mill core tiles covering:
    //   - `pv_player_spawn_pad`: (-324, 34, -468) -> tile (-11, -15) @ 1.0 m: x in [-352, -320), z in [-480, -448)
    //   - `pv_main_mill_canal`: x in [-336, -318], z in [-544, -496], bed y=30.5 -> tile (-11, -17) & (-11, -16)
    //   - `re_canal_timber_bridge`: x in [-344, -332], z = -520, y = 34.0 over canal bed 30.5 -> tile (-11, -17)
    let tile_spawn_base = pipe.build_tile(-11, -15, 1.0, 32, 1, &[]);
    let tile_canal_base = pipe.build_tile(-11, -17, 1.0, 32, 1, &[]);

    // 1. Verify frozen Hydro-Mill coordinates & bridge deck over canal.
    let spawn_hit = tile_spawn_base
        .support_below(-324.0, 35.5, -468.0, 3.0, 2.0)
        .expect("player spawn pad must have solid support");
    assert!(
        (spawn_hit.y_m() - 34.0).abs() <= 0.15,
        "player spawn pad must sit at y=34.0m, got {:.3}m",
        spawn_hit.y_m()
    );
    assert!(SpanFlags::is_protected(spawn_hit.flags));

    let canal_hit = tile_canal_base
        .support_below(-327.0, 33.0, -530.0, 4.0, 2.0)
        .expect("main mill canal must have watertight floor");
    assert!(
        (canal_hit.y_m() - 30.5).abs() <= 0.15,
        "main mill canal bed must sit at exact y=30.5m, got {:.3}m",
        canal_hit.y_m()
    );
    assert!(SpanFlags::has(
        canal_hit.flags,
        SpanFlags::PROTECTED | SpanFlags::WATER_CHANNEL
    ));

    // Verify `re_canal_timber_bridge` deck spans over the canal at (-334.0, -520.0) without filling canal!
    let bridge_spans = tile_canal_base.spans_at(-334.5, -520.5);
    assert!(
        bridge_spans.len() >= 2,
        "canal timber bridge over canal at (-334.5, -520.5) must emit floating BRIDGE_DECK above canal bed; got {:?}",
        bridge_spans
    );
    let under_bridge = tile_canal_base
        .support_below(-334.5, 32.0, -520.5, 3.0, 2.0)
        .expect("under canal timber bridge must find canal bed");
    assert!((under_bridge.y_m() - 30.5).abs() <= 0.15);
    let on_bridge = tile_canal_base
        .support_below(-334.5, 35.5, -520.5, 3.0, 2.0)
        .expect("on canal timber bridge must find bridge deck");
    assert!((on_bridge.y_m() - 34.0).abs() <= 0.25);
    assert!(SpanFlags::has(on_bridge.flags, SpanFlags::BRIDGE_DECK));

    // 2. Attempt destructive carving & filling INSIDE protected volumes -> MUST BE 100% REJECTED!
    let illegal_edits = vec![
        TerrainEditOp::carve_aabb(1, [-326.5, 28.0, -470.5], [-321.5, 37.0, -465.5]),
        TerrainEditOp::carve_sphere(2, [-324.0, 34.0, -468.0], 2.5),
        TerrainEditOp::fill_aabb(
            3,
            [-334.0, 30.5, -536.0],
            [-322.0, 36.0, -524.0],
            ReliefMaterialId::BASALT,
        ),
        TerrainEditOp::carve_capsule(4, [-334.0, 31.0, -534.0], [-322.0, 31.0, -526.0], 2.0),
    ];
    for op in &illegal_edits {
        assert!(
            edit_intrudes_protected(op, &pipe.plan),
            "edit op {} inside protected volume must be flagged by edit_intrudes_protected",
            op.op_id
        );
    }

    let mut tile_spawn_after = tile_spawn_base.clone();
    let rep_spawn = apply_terrain_edits_to_tile(&mut tile_spawn_after, &illegal_edits, &pipe.plan);
    assert!(
        rep_spawn.rejected_protected_cells > 0,
        "protected spawn edits must be recorded as rejected"
    );
    assert_eq!(
        tile_spawn_after.spans_at(-324.0, -468.0),
        tile_spawn_base.spans_at(-324.0, -468.0),
        "protected spawn column MUST remain bit-for-bit untouched"
    );

    let mut tile_canal_after = tile_canal_base.clone();
    let rep_canal = apply_terrain_edits_to_tile(&mut tile_canal_after, &illegal_edits, &pipe.plan);
    assert!(
        rep_canal.rejected_protected_cells > 0,
        "protected canal edits must be recorded as rejected"
    );
    assert_eq!(
        tile_canal_after.spans_at(-327.0, -530.0),
        tile_canal_base.spans_at(-327.0, -530.0),
        "protected canal column MUST remain bit-for-bit untouched"
    );

    // 3. Straddling edit (half inside `pv_player_spawn_pad`, half outside in unprotected hillside):
    //    Protected core stays untouched, unprotected outer side gets clamped & applied!
    let straddle_edit = TerrainEditOp::carve_aabb(10, [-338.0, 26.0, -470.0], [-323.0, 36.0, -466.0]);
    let mut tile_straddle = tile_spawn_base.clone();
    let rep_straddle = apply_terrain_edits_to_tile(&mut tile_straddle, &[straddle_edit], &pipe.plan);
    assert!(
        rep_straddle.rejected_protected_cells > 0 && rep_straddle.applied_cells > 0,
        "straddling edit must reject protected cells and apply cleanly to unprotected cells: {rep_straddle:?}"
    );
    assert_eq!(
        tile_straddle.spans_at(-324.0, -468.0),
        tile_spawn_base.spans_at(-324.0, -468.0),
        "straddling edit MUST NEVER intrude into protected spawn pad"
    );

    // 4. Valid unprotected underground tunnel carve + fill + paint on an unprotected bluff tile!
    //    Tile (-14, -14): x in [-448, -416), z in [-448, -416) (west headland, 0 protected volumes).
    let base_unprot = pipe.build_tile(-14, -14, 1.0, 32, 1, &[]);
    let tunnel_carve =
        TerrainEditOp::carve_capsule(20, [-442.0, 22.0, -444.0], [-432.0, 22.0, -444.0], 2.5);
    let quarry_fill = TerrainEditOp::fill_aabb(
        21,
        [-446.0, 35.0, -446.0],
        [-443.0, 39.0, -443.0],
        ReliefMaterialId::ASHLAR,
    );
    let paint_op = TerrainEditOp::paint_sphere(22, [-430.0, 35.0, -444.0], 2.0, ReliefMaterialId::SANDSTONE);
    assert!(!edit_intrudes_protected(&tunnel_carve, &pipe.plan));

    let edited_unprot = pipe.build_tile(
        -14,
        -14,
        1.0,
        32,
        1,
        &[tunnel_carve, quarry_fill, paint_op],
    );
    assert_ne!(
        edited_unprot.canonical_digest(),
        base_unprot.canonical_digest(),
        "valid unprotected edits must update ColumnTile digest"
    );
    let tunnel_spans = edited_unprot.spans_at(-437.0, -444.0);
    assert!(
        tunnel_spans.len() >= 2,
        "valid unprotected tunnel carve must split column into floor + ceiling spans"
    );
    let edited_pkt = mesh_tile(&edited_unprot, 1, &NeighborColumns::none(), None);
    assert_valid_mesh_packet_cw(&edited_pkt, "edited_unprotected_tunnel_tile");

    // Verify 3D density directly refuses carving inside ProtectedVolume.
    let macro_spawn = pipe.field.sample_macro(-324.0, -468.0);
    let d_spawn = sample_density_3d(-324.0, 33.0, -468.0, 34.0, &macro_spawn, &pipe.density_ctx);
    assert!(d_spawn.density > 0.0 && SpanFlags::is_protected(d_spawn.flags));
}

// ---------------------------------------------------------------------------
// Test 5: Multi-Tile Cross-Boundary Continuity, Negative/Zero Coords & Determinism
// ---------------------------------------------------------------------------

#[test]
fn multi_tile_cross_boundary_continuity_origin_and_determinism() {
    let pipe = RealPilotPipeline::build(CANONICAL_SEED);

    // 1. 2x2 grid in the negative Hydro-Mill bluff quadrant: (-11..=-10, -14..=-13) @ 1.0 m.
    let mut world = SparseColumnWorld::new(1.0, 32, pipe.revision).unwrap();
    let coords = [(-11, -14), (-10, -14), (-11, -13), (-10, -13)];
    let mut digests_pass1 = Vec::new();
    for &(tx, tz) in &coords {
        let tile = pipe.build_tile(tx, tz, 1.0, 32, 1, &[]);
        digests_pass1.push(tile.canonical_digest());
        world.tiles.insert((i64::from(tx), i64::from(tz)), tile);
    }

    // Rebuild a second time and assert 100% bit-exact deterministic digests.
    for (idx, &(tx, tz)) in coords.iter().enumerate() {
        let tile_again = pipe.build_tile(tx, tz, 1.0, 32, 1, &[]);
        assert_eq!(
            tile_again.canonical_digest(),
            digests_pass1[idx],
            "tile ({tx}, {tz}) must be bit-exact deterministic across runs"
        );
    }

    // Mesh all 4 tiles with full `NeighborColumns::from_world` halo and validate geometry & digests!
    for &(tx, tz) in &coords {
        let tile = world.tiles.get(&(i64::from(tx), i64::from(tz))).unwrap();
        let nbrs = NeighborColumns::from_world(&world, i64::from(tx), i64::from(tz));
        let pkt = mesh_tile(tile, 1, &nbrs, None);
        assert_valid_mesh_packet_cw(&pkt, &format!("quad_tile_{tx}_{tz}"));
    }

    // Verify smooth cross-tile boundary continuity across `x = -320.0` (`tile -11` col 31 <-> `tile -10` col 0)
    // and `z = -416.0` (`tile -14` row 31 <-> `tile -13` row 0) — zero artificial tile-edge cliff seams!
    let t_w = world.tiles.get(&(-11, -13)).unwrap();
    let t_e = world.tiles.get(&(-10, -13)).unwrap();
    let mut max_boundary_step_m = 0.0_f64;
    for lz in 0..32u32 {
        let cw = t_w.get_column(31, lz).unwrap();
        let ce = t_e.get_column(0, lz).unwrap();
        let hw = cw.spans().last().unwrap().hi_q.to_meters();
        let he = ce.spans().last().unwrap().hi_q.to_meters();
        max_boundary_step_m = max_boundary_step_m.max((hw - he).abs());
    }
    assert!(
        max_boundary_step_m <= 6.0,
        "cross-tile boundary step across x=-320 must reflect real terrain slope with no tile seam jump (got {max_boundary_step_m:.2}m)"
    );

    // 2. Origin-straddling tiles `(-1, -1)`, `(0, -1)`, `(-1, 0)`, `(0, 0)` verify Euclidean negative-zero alignment.
    let origin_coords = [(-1, -1), (0, -1), (-1, 0), (0, 0)];
    let mut origin_world = SparseColumnWorld::new(1.0, 32, pipe.revision).unwrap();
    for &(tx, tz) in &origin_coords {
        let tile = pipe.build_tile(tx, tz, 1.0, 32, 1, &[]);
        origin_world.tiles.insert((i64::from(tx), i64::from(tz)), tile);
    }
    let neg_x_edge = origin_world
        .tiles
        .get(&(-1, -1))
        .unwrap()
        .get_column(31, 31)
        .unwrap();
    let pos_x_edge = origin_world
        .tiles
        .get(&(0, -1))
        .unwrap()
        .get_column(0, 31)
        .unwrap();
    let dh_zero = (neg_x_edge.spans().last().unwrap().hi_q.to_meters()
        - pos_x_edge.spans().last().unwrap().hi_q.to_meters())
    .abs();
    assert!(
        dh_zero <= 1.5,
        "crossing x=0 between tile (-1,-1) and (0,-1) must have zero off-by-one seam (dh={dh_zero:.3}m)"
    );
}

// ---------------------------------------------------------------------------
// Test 6: Procedural Coastal Headland Arch & Sea-Cave Meshing + Multi-Seed
// ---------------------------------------------------------------------------

#[test]
fn procedural_headland_arch_and_sea_cave_meshing_and_multi_seed() {
    for &seed in &[CANONICAL_SEED, 777_888_u64] {
        let pipe = RealPilotPipeline::build(seed);

        // Verify procedural coastal headland arch satisfies all arch invariants + meshes cleanly.
        let proc_arch = pipe
            .density_ctx
            .arches
            .iter()
            .find(|a| a.id.starts_with("proc_headland_arch_"))
            .expect("must synthesize procedural coastal headland arch");
        let mid = proc_arch.centerline_xyz[proc_arch.centerline_xyz.len() / 2];
        let tx0 = ((mid[0] - 16.0) / 32.0).floor() as i32;
        let tx1 = ((mid[0] + 16.0) / 32.0).floor() as i32;
        let tz0 = ((mid[2] - 16.0) / 32.0).floor() as i32;
        let tz1 = ((mid[2] + 16.0) / 32.0).floor() as i32;
        let mut world = SparseColumnWorld::new(1.0, 32, pipe.revision).unwrap();
        for tz in tz0..=tz1 {
            for tx in tx0..=tx1 {
                let tile = pipe.build_tile(tx, tz, 1.0, 32, 1, &[]);
                let pkt = mesh_tile(&tile, 1, &NeighborColumns::none(), None);
                assert_valid_mesh_packet_cw(&pkt, &format!("proc_arch_seed_{seed}_{tx}_{tz}"));
                world.tiles.insert((i64::from(tx), i64::from(tz)), tile);
            }
        }
        let rep = measure_arch_clearance(&world, proc_arch, 1.0);
        assert!(
            rep.multi_span_cells >= 8,
            "procedural arch '{}' must produce multi-span tunnel (got {})",
            proc_arch.id,
            rep.multi_span_cells
        );
        assert!(rep.min_clearance_q >= MIN_ARCH_CLEARANCE_Q);
        assert!(rep.min_roof_thickness_q >= MIN_ARCH_ROOF_THICKNESS_Q);
        assert!(meters_to_q(rep.measured_clear_width_m).unwrap() >= MIN_ARCH_WIDTH_Q);
        assert_eq!(rep.wrong_snap_up_count, 0);

        // Verify shallow coastal sea-cave meshes with real -Y ceiling faces and walkable floor.
        let cave = &pipe.density_ctx.sea_caves[0];
        let interior_x = cave.mouth_xyz[0] + cave.inward_dir_xz[0] * (cave.depth_m * 0.45);
        let interior_z = cave.mouth_xyz[2] + cave.inward_dir_xz[1] * (cave.depth_m * 0.45);
        let ctx_x = (interior_x / 32.0).floor() as i32;
        let ctx_z = (interior_z / 32.0).floor() as i32;
        let cave_tile = pipe.build_tile(ctx_x, ctx_z, 1.0, 32, 1, &[]);
        let cave_pkt = mesh_tile(&cave_tile, 1, &NeighborColumns::none(), None);
        assert_valid_mesh_packet_cw(&cave_pkt, &format!("sea_cave_seed_{seed}"));
        assert!(
            count_underside_triangles(&cave_pkt) > 0,
            "coastal sea-cave tile must emit -Y ceiling triangles"
        );
        let floor_hit = cave_tile
            .support_below(interior_x, cave.mouth_xyz[1] + 1.5, interior_z, 3.0, 2.0)
            .expect("sea-cave interior must provide walkable floor without snapping to roof");
        assert!(
            (floor_hit.y_m() - cave.mouth_xyz[1]).abs() <= 0.6,
            "sea-cave support_below must return cave floor (~{:.2}m), got {:.2}m",
            cave.mouth_xyz[1],
            floor_hit.y_m()
        );
    }
}
