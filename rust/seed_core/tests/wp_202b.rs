//! Ticket 202B acceptance tests:
//! - Multi-page greedy atlas mesher (`mesh_pages`, 1px gutter, exact content-boundary UVs,
//!   RG8 u16 material IDs, independent coverage/AO, deterministic scan order, i32 index check)
//! - Negative-coordinate Euclidean brick splitting, 1-cell cross-brick halo & 26-neighborhood AO,
//!   dirty brick tracking, material table revision, and read-only `FieldView`
//! - `.cvox` v1 binary roundtrip and strict pre-allocation budget / CRC / truncation / bounds rejection.

use seed_core::atlas_mesher::{
    ATLAS_GUTTER_PX, BrickRange, MeshError, RenderBucket, checked_i32_indices_from_slice,
    decode_material_id_rg8, encode_material_id_rg8, mesh_pages, mesh_pages_with_max_page_dim,
    pack_rgb, try_build_chunk_atlas_mesh_with_max_dim,
};
use seed_core::cvox::{
    CVOX_HEADER_BYTES, CVOX_MAGIC, CVOX_VERSION_V1, CvoxDecodeLimits, CvoxError, CvoxPaletteEntry,
    CvoxVolume, encode_cvox_v1, load_cvox_bytes, load_cvox_bytes_with_limits, parse_header,
};
use seed_core::material::{SemanticMaterial, SemanticMaterialTable};
use seed_core::voxel_field::{VoxelCell, VoxelField, split_voxel_coord};
use std::path::Path;

fn make_material(id: u16, key: &str, sound_group: &str) -> SemanticMaterial {
    SemanticMaterial {
        id,
        key: key.to_string(),
        density_kg_m3: 2400.0,
        flammability01: 0.0,
        burn_temp_c: 9999.0,
        conductivity01: 0.1,
        thermal_conductivity: 1.5,
        hardness01: 0.7,
        buoyancy_factor: 0.0,
        absorbency01: 0.0,
        fluid_permeable: false,
        is_fluid_placeholder: false,
        sound_group: sound_group.to_string(),
    }
}

fn test_material_table_extended() -> SemanticMaterialTable {
    let mut table = SemanticMaterialTable::builtin_defaults();
    table.materials.push(make_material(17, "glass", "glass"));
    table
        .materials
        .push(make_material(18, "emissive_rune", "crystal"));
    table.materials.push(make_material(255, "basalt_255", "stone"));
    table
        .materials
        .push(make_material(256, "obsidian_256", "stone"));
    table
        .materials
        .push(make_material(65535, "aether_max_65535", "crystal"));
    table
}

#[test]
fn single_voxel_emits_six_faces_exact_bounds_and_open_ao4() {
    let table = test_material_table_extended();
    let mut field = VoxelField::new(0.25);
    field.set_voxel(0, 0, 0, VoxelCell::solid(pack_rgb(200, 120, 40), 1));

    let view = field.view();
    let range = BrickRange::from_field(&view).expect("non-empty field range");
    let batch = mesh_pages(&view, range, 0, &table).expect("mesh_pages single voxel");

    assert_eq!(batch.exposed_faces, 6);
    assert_eq!(batch.merged_quads, 6);
    assert_eq!(batch.positions.len(), 24);
    assert_eq!(batch.normals.len(), 24);
    assert_eq!(batch.uvs.len(), 24);
    assert_eq!(batch.ao4.len(), 24);
    assert_eq!(batch.indices.len(), 36);
    assert_eq!(batch.pages.len(), 1);
    assert_eq!(batch.surfaces.len(), 1);
    assert_eq!(batch.surfaces[0].bucket, RenderBucket::Opaque);
    assert_eq!(batch.surfaces[0].first_index, 0);
    assert_eq!(batch.surfaces[0].index_count, 36);

    for axis in 0..3 {
        assert!((batch.bounds.min[axis] - 0.0).abs() < 1e-6);
        assert!((batch.bounds.max[axis] - 0.25).abs() < 1e-6);
    }
    for ao in &batch.ao4 {
        assert_eq!(*ao, [255, 255, 255, 255]);
    }

    let i32_indices = batch.checked_i32_indices().expect("indices fit in i32");
    assert_eq!(i32_indices.len(), 36);
}

#[test]
fn thin_wall_emits_both_opposing_faces_and_four_edges() {
    let table = test_material_table_extended();
    let mut field = VoxelField::new(0.125);
    // 1-voxel-thick wall in YZ plane: x = 0, y in 0..4, z in 0..4 (16 voxels).
    for y in 0..4 {
        for z in 0..4 {
            field.set_voxel(0, y, z, VoxelCell::solid(pack_rgb(160, 160, 170), 1));
        }
    }

    let view = field.view();
    let range = BrickRange::single([0, 0, 0]);
    let batch = mesh_pages(&view, range, 0, &table).expect("mesh_pages thin wall");

    // Exposed faces: 16 (+X) + 16 (-X) + 4 (+Y) + 4 (-Y) + 4 (+Z) + 4 (-Z) = 48.
    // Pure-geometry greedy merge collapses each side to 1 quad -> 6 quads total.
    assert_eq!(batch.exposed_faces, 48);
    assert_eq!(batch.merged_quads, 6);
    assert_eq!(batch.positions.len(), 24);
    assert_eq!(batch.indices.len(), 36);

    let pos_x_verts = batch
        .normals
        .iter()
        .filter(|n| (n[0] - 1.0).abs() < 1e-5)
        .count();
    let neg_x_verts = batch
        .normals
        .iter()
        .filter(|n| (n[0] + 1.0).abs() < 1e-5)
        .count();
    assert_eq!(pos_x_verts, 4);
    assert_eq!(neg_x_verts, 4);
}

#[test]
fn checkerboard_16x16_merges_to_4_verts_6_indices_with_exact_uvs_and_gutter() {
    let table = test_material_table_extended();
    let color_a = [212u8, 64u8, 48u8];
    let color_b = [44u8, 128u8, 224u8];
    let packed_a = pack_rgb(color_a[0], color_a[1], color_a[2]);
    let packed_b = pack_rgb(color_b[0], color_b[1], color_b[2]);

    let mut field = VoxelField::new(0.125);
    for z in 0..16 {
        for x in 0..16 {
            let color = if (x + z) % 2 == 0 { packed_a } else { packed_b };
            field.set_voxel(x, 0, z, VoxelCell::solid(color, 1));
        }
    }

    let view = field.view();
    let batch = mesh_pages(&view, BrickRange::single([0, 0, 0]), 0, &table)
        .expect("mesh_pages checkerboard");

    assert_eq!(batch.exposed_faces, 576);
    assert_eq!(batch.merged_quads, 6);
    assert_eq!(batch.pages.len(), 1);
    let page = &batch.pages[0];
    assert_eq!(page.gutter_px, ATLAS_GUTTER_PX);

    // Find top-face (+Y) quad: strictly 4 vertices, 6 indices.
    let top_verts: Vec<usize> = batch
        .normals
        .iter()
        .enumerate()
        .filter_map(|(i, n)| if (n[1] - 1.0).abs() < 1e-5 { Some(i) } else { None })
        .collect();
    assert_eq!(top_verts.len(), 4);

    let uv0 = batch.uvs[top_verts[0]];
    let uv2 = batch.uvs[top_verts[2]];

    // Verify exact integer content-boundary UVs (ZERO 0.001 inset!).
    let rect_x_f = uv0[0] * (page.width as f32);
    let rect_y_f = uv0[1] * (page.height as f32);
    let rect_x1_f = uv2[0] * (page.width as f32);
    let rect_y1_f = uv2[1] * (page.height as f32);

    let rect_x = rect_x_f.round() as u32;
    let rect_y = rect_y_f.round() as u32;
    assert!(
        (rect_x_f - rect_x as f32).abs() < 1e-5,
        "u_min must land on exact integer pixel boundary without 0.001 inset"
    );
    assert!(
        (rect_y_f - rect_y as f32).abs() < 1e-5,
        "v_min must land on exact integer pixel boundary without 0.001 inset"
    );
    assert!((rect_x1_f - (rect_x + 16) as f32).abs() < 1e-5);
    assert!((rect_y1_f - (rect_y + 16) as f32).abs() < 1e-5);
    assert!(rect_x >= 1 && rect_y >= 1, "content rect must be inset by 1px gutter");

    // Verify all 256 interior texels match the checkerboard RGB and full AO.
    for dv in 0..16u32 {
        for du in 0..16u32 {
            let px = page
                .sample_albedo_ao(rect_x + du, rect_y + dv)
                .expect("interior texel");
            let expected = if (du + dv) % 2 == 0 { color_a } else { color_b };
            assert_eq!([px[0], px[1], px[2]], expected);
            assert_eq!(px[3], 255);
        }
    }

    // Verify 1px clamped gutter on edges and corners matches adjacent interior edge texels.
    assert_eq!(
        page.sample_albedo_ao(rect_x - 1, rect_y),
        page.sample_albedo_ao(rect_x, rect_y)
    );
    assert_eq!(
        page.sample_albedo_ao(rect_x + 16, rect_y + 15),
        page.sample_albedo_ao(rect_x + 15, rect_y + 15)
    );
    assert_eq!(
        page.sample_albedo_ao(rect_x - 1, rect_y - 1),
        page.sample_albedo_ao(rect_x, rect_y)
    );
    assert_eq!(
        page.sample_albedo_ao(rect_x + 16, rect_y + 16),
        page.sample_albedo_ao(rect_x + 15, rect_y + 15)
    );
}

#[test]
fn negative_coords_euclid_bricks_cross_brick_halo_and_dirty_tracking() {
    assert_eq!(split_voxel_coord(0), (0, 0));
    assert_eq!(split_voxel_coord(15), (0, 15));
    assert_eq!(split_voxel_coord(16), (1, 0));
    assert_eq!(split_voxel_coord(-1), (-1, 15));
    assert_eq!(split_voxel_coord(-16), (-1, 0));
    assert_eq!(split_voxel_coord(-17), (-2, 15));

    let table = test_material_table_extended();
    let mut field = VoxelField::new(0.125);
    let stone_rgb = pack_rgb(150, 150, 150);

    // Build a 2x1x2 floor spanning bricks (-1, 0, -1), (0, 0, -1), (-1, 0, 0), (0, 0, 0).
    for z in -1..=0 {
        for x in -1..=0 {
            field.set_voxel(x, 0, z, VoxelCell::solid(stone_rgb, 1));
        }
    }
    // Drain dirty bricks and verify boundary-adjacent bricks were marked dirty.
    let dirty_floor = field.take_dirty_bricks();
    assert!(dirty_floor.contains(&(0, 0, 0)));
    assert!(dirty_floor.contains(&(-1, 0, 0)));
    assert!(dirty_floor.contains(&(0, 0, -1)));
    assert!(dirty_floor.contains(&(-1, 0, -1)));
    assert_eq!(field.dirty_brick_count(), 0);

    // Place a single occluder pillar at (-1, 1, -1) in negative brick (-1, 0, -1).
    // Its corner diagonally touches the +Y face of voxel (0, 0, 0) in brick (0, 0, 0)!
    field.set_voxel(-1, 1, -1, VoxelCell::solid(stone_rgb, 1));
    let dirty_after_pillar = field.take_dirty_bricks();
    assert!(
        dirty_after_pillar.contains(&(0, 0, 0)),
        "modifying corner boundary (-1, 1, -1) must mark diagonal halo neighbor brick (0, 0, 0) dirty"
    );

    // Check 1-cell halo of brick (0, 0, 0) directly sees (-1, 1, -1) at local (-1, 1, -1).
    let view = field.view();
    let halo0 = view.sample_brick_halo((0, 0, 0));
    assert!(halo0.is_solid_local(-1, 0, 0));
    assert!(halo0.is_solid_local(0, 0, -1));
    assert!(halo0.is_solid_local(-1, 1, -1));

    // Mesh only brick (0, 0, 0):
    // - Its -X and -Z faces must be culled by neighbors (-1, 0, 0) and (0, 0, -1) via halo!
    // - Its +Y face at (0, 0, 0) must have darkened corner 0 (-1, -1) AO due to (-1, 1, -1)!
    let batch = mesh_pages(&view, BrickRange::single([0, 0, 0]), 0, &table)
        .expect("mesh brick (0,0,0) with cross-brick halo");

    // Voxel (0, 0, 0) has 4 exposed faces (+Y, -Y, +X, +Z); -X and -Z are culled by negative bricks.
    assert_eq!(batch.exposed_faces, 4);

    let top_vert_idx = batch
        .normals
        .iter()
        .position(|n| (n[1] - 1.0).abs() < 1e-5)
        .expect("top face vertex");
    let top_ao4 = batch.ao4[top_vert_idx];
    assert!(
        top_ao4[0] < 255,
        "corner (-1, -1) of (0,0,0) +Y face must be darkened by (-1, 1, -1) across brick boundary, got {top_ao4:?}"
    );
    assert_eq!(top_ao4[2], 255, "open opposite corner (+1, +1) must remain 255");

    // Material table revision bump marks all occupied bricks dirty.
    let rev = field.bump_material_table_revision();
    assert_eq!(rev, 2);
    assert_eq!(field.material_table_revision(), 2);
    assert!(field.is_brick_dirty((0, 0, 0)));
    assert!(field.is_brick_dirty((-1, 0, -1)));
}

#[test]
fn out_of_order_brick_insertion_produces_bit_identical_mesh_batch() {
    let table = test_material_table_extended();
    let coords = [
        (-17, -1, -17, pack_rgb(10, 20, 30), 1u16),
        (-1, 0, -1, pack_rgb(40, 50, 60), 2u16),
        (0, 0, 0, pack_rgb(70, 80, 90), 3u16),
        (16, 0, 0, pack_rgb(100, 110, 120), 17u16),
        (0, 16, 16, pack_rgb(130, 140, 150), 18u16),
        (-32, 16, 32, pack_rgb(160, 170, 180), 256u16),
        (31, -16, -31, pack_rgb(190, 200, 210), 65535u16),
    ];

    let mut field_a = VoxelField::new(0.125);
    for &(x, y, z, rgb, mat) in &coords {
        field_a.set_voxel(x, y, z, VoxelCell::solid(rgb, mat));
    }

    let mut field_b = VoxelField::new(0.125);
    for &(x, y, z, rgb, mat) in coords.iter().rev() {
        field_b.set_voxel(x, y, z, VoxelCell::solid(rgb, mat));
    }

    let view_a = field_a.view();
    let view_b = field_b.view();
    let range_a = BrickRange::from_field(&view_a).expect("range A");
    let range_b = BrickRange::from_field(&view_b).expect("range B");
    assert_eq!(range_a, range_b);

    let batch_a = mesh_pages(&view_a, range_a, 0, &table).expect("batch A");
    let batch_b = mesh_pages(&view_b, range_b, 0, &table).expect("batch B");

    assert_eq!(batch_a.source_hash, batch_b.source_hash);
    assert_eq!(batch_a.exposed_faces, batch_b.exposed_faces);
    assert_eq!(batch_a.merged_quads, batch_b.merged_quads);
    assert_eq!(batch_a.positions, batch_b.positions);
    assert_eq!(batch_a.normals, batch_b.normals);
    assert_eq!(batch_a.uvs, batch_b.uvs);
    assert_eq!(batch_a.indices, batch_b.indices);
    assert_eq!(batch_a.ao4, batch_b.ao4);
    assert_eq!(batch_a.surfaces, batch_b.surfaces);
    assert_eq!(batch_a.pages, batch_b.pages);
}

#[test]
fn u16_material_ids_rg8_roundtrip_and_translucent_coverage_separation() {
    for mat_id in [1u16, 255u16, 256u16, 65535u16] {
        let [lo, hi] = encode_material_id_rg8(mat_id);
        assert_eq!(decode_material_id_rg8(lo, hi), mat_id);
    }

    let table = test_material_table_extended();
    let mut field = VoxelField::new(0.125);

    // Place 4 opaque voxels with IDs 1, 255, 256, 65535 and 1 translucent glass voxel (ID 17).
    field.set_voxel(0, 0, 0, VoxelCell::solid(pack_rgb(10, 10, 10), 1));
    field.set_voxel(2, 0, 0, VoxelCell::solid(pack_rgb(20, 20, 20), 255));
    field.set_voxel(4, 0, 0, VoxelCell::solid(pack_rgb(30, 30, 30), 256));
    field.set_voxel(6, 0, 0, VoxelCell::solid(pack_rgb(40, 40, 40), 65535));
    field.set_voxel(8, 0, 0, VoxelCell::solid(pack_rgb(180, 220, 245), 17));

    let view = field.view();
    let batch = mesh_pages(&view, BrickRange::single([0, 0, 0]), 0, &table)
        .expect("mesh_pages u16 materials");

    // Must produce separate surfaces for Opaque and Translucent.
    assert!(
        batch
            .surfaces
            .iter()
            .any(|s| s.bucket == RenderBucket::Opaque)
    );
    assert!(
        batch
            .surfaces
            .iter()
            .any(|s| s.bucket == RenderBucket::Translucent)
    );

    let page = &batch.pages[0];
    let mut seen_ids = std::collections::BTreeSet::new();
    let mut saw_glass_with_full_ao_and_partial_coverage = false;
    let mut saw_opaque_with_full_coverage = false;

    for ty in 0..page.height {
        for tx in 0..page.width {
            let mat_id = page.decode_material_id_at(tx, ty).expect("mat id");
            let albedo_ao = page.sample_albedo_ao(tx, ty).expect("albedo_ao");
            let cov = page.sample_coverage(tx, ty).expect("coverage");
            if albedo_ao[3] > 0 {
                seen_ids.insert(mat_id);
                if mat_id == 17 {
                    // Glass albedo.a MUST store baked AO (255 on open face), NEVER glass opacity!
                    assert_eq!(albedo_ao[3], 255);
                    assert!(cov < 255, "glass coverage_a must encode translucency (< 255)");
                    saw_glass_with_full_ao_and_partial_coverage = true;
                } else if mat_id == 1 || mat_id == 255 || mat_id == 256 || mat_id == 65535 {
                    assert_eq!(cov, 255, "opaque coverage_a must be 255");
                    saw_opaque_with_full_coverage = true;
                }
            }
        }
    }

    for expected_id in [1u16, 17u16, 255u16, 256u16, 65535u16] {
        assert!(
            seen_ids.contains(&expected_id),
            "expected RG8-decoded semantic material ID {expected_id} in atlas page, saw {seen_ids:?}"
        );
    }
    assert!(saw_glass_with_full_ao_and_partial_coverage);
    assert!(saw_opaque_with_full_coverage);
}

#[test]
fn multi_page_pagination_spills_cleanly_without_dropping_quads_and_checks_overflow() {
    let table = test_material_table_extended();
    let mut field = VoxelField::new(0.125);

    // 5x5x2 = 50 isolated voxels spaced by 2 -> 50 * 6 = 300 unmergeable 1x1 quads.
    // With 1px gutter, each 1x1 quad occupies 3x3 = 9 texels (2700 texels total),
    // which MUST spill across at least 3 pages when max_page_dim = 32 (32*32 = 1024 texels/page).
    for y in 0..2 {
        for z in 0..5 {
            for x in 0..5 {
                field.set_voxel(
                    x * 2,
                    y * 2,
                    z * 2,
                    VoxelCell::solid(pack_rgb(100, 150, 200), 1),
                );
            }
        }
    }

    let view = field.view();
    let range = BrickRange::from_field(&view).expect("non-empty range");
    let batch = mesh_pages_with_max_page_dim(&view, range, 0, &table, 32)
        .expect("multi-page pagination must succeed without dropping quads");

    assert_eq!(batch.exposed_faces, 300);
    assert_eq!(batch.merged_quads, 300);
    assert!(
        batch.pages.len() >= 3,
        "300 padded 3x3 quads must spill across >= 3 32x32 pages, got {}",
        batch.pages.len()
    );
    for (idx, page) in batch.pages.iter().enumerate() {
        assert_eq!(page.page_index, idx as u32);
        assert!(page.width <= 32 && page.height <= 32);
        assert!(page.used_texels > 0);
    }

    let total_surface_indices: u32 = batch.surfaces.iter().map(|s| s.index_count).sum();
    assert_eq!(total_surface_indices, 300 * 6);
    assert_eq!(batch.indices.len(), 300 * 6);
    assert_eq!(batch.positions.len(), 300 * 4);

    // Single-page fallible API must return explicit SinglePageOverflow instead of silently dropping!
    let single_err = try_build_chunk_atlas_mesh_with_max_dim(&field, [0, 0, 0], 16, 1, &table, 16)
        .expect_err("300 quads must overflow a 16x16 single page");
    assert!(matches!(single_err, MeshError::SinglePageOverflow { .. }));

    // Checked i32 index guard must reject values > i32::MAX.
    let overflow_err = checked_i32_indices_from_slice(&[0, 1, u32::MAX], 3)
        .expect_err("u32::MAX index must be rejected before i32 conversion");
    assert!(matches!(overflow_err, MeshError::IndexOverflowI32 { .. }));
}

#[test]
fn cvox_v1_roundtrip_and_strict_rejections() {
    let volume = CvoxVolume {
        flags: 0x0005,
        dim_x: 4,
        dim_y: 2,
        dim_z: 3,
        voxel_size_meters: 0.125,
        palette: vec![
            CvoxPaletteEntry {
                r: 120,
                g: 130,
                b: 140,
                flags: 0,
                semantic_material_id: 1,
            },
            CvoxPaletteEntry {
                r: 200,
                g: 100,
                b: 50,
                flags: 1,
                semantic_material_id: 256,
            },
            CvoxPaletteEntry {
                r: 255,
                g: 240,
                b: 180,
                flags: 2,
                semantic_material_id: 65535,
            },
        ],
        voxels: vec![
            1, 1, 0, 2, 0, 0, 3, 3, 0, 1, 2, 3, // y = 0 (12)
            0, 0, 0, 0, 2, 2, 2, 0, 3, 0, 1, 0, // y = 1 (12)
        ],
    };

    let bytes = encode_cvox_v1(&volume).expect("encode_cvox_v1");
    assert_eq!(&bytes[0..4], &CVOX_MAGIC);
    let header = parse_header(&bytes).expect("parse_header");
    assert_eq!(header.version, CVOX_VERSION_V1);
    assert_eq!(header.palette_count, 3);
    assert_eq!(header.semantic_count, 3);

    let decoded = load_cvox_bytes(&bytes).expect("load_cvox_bytes roundtrip");
    assert_eq!(decoded, volume);

    // 1. Bad CRC rejected.
    let mut bad_crc = bytes.clone();
    let last = bad_crc.len() - 1;
    bad_crc[last] ^= 0x80;
    assert!(matches!(
        load_cvox_bytes(&bad_crc),
        Err(CvoxError::CrcMismatch { .. })
    ));

    // 2. Truncated header and truncated payload rejected.
    assert!(matches!(
        load_cvox_bytes(&bytes[..CVOX_HEADER_BYTES - 1]),
        Err(CvoxError::TruncatedHeader { .. })
    ));
    assert!(matches!(
        load_cvox_bytes(&bytes[..bytes.len() - 4]),
        Err(CvoxError::LengthMismatch { .. })
    ));

    // 3. Zero dimension rejected.
    let mut zero_dim = bytes.clone();
    zero_dim[8..12].copy_from_slice(&0u32.to_le_bytes());
    assert!(matches!(
        load_cvox_bytes(&zero_dim),
        Err(CvoxError::InvalidDimensions(0, _, _))
    ));

    // 4. Abnormal voxel_size rejected (NaN, 0.0, negative, huge).
    for bad_vs in [0.0f32, -0.125, f32::NAN, f32::INFINITY, 1e6] {
        let mut bad_size = bytes.clone();
        bad_size[20..24].copy_from_slice(&bad_vs.to_le_bytes());
        assert!(matches!(
            load_cvox_bytes(&bad_size),
            Err(CvoxError::InvalidVoxelSize(_))
        ));
    }

    // 5. Dimension product checked_mul / budget overflow rejected BEFORE allocation.
    let mut huge_dims = bytes.clone();
    huge_dims[8..12].copy_from_slice(&2048u32.to_le_bytes());
    huge_dims[12..16].copy_from_slice(&2048u32.to_le_bytes());
    huge_dims[16..20].copy_from_slice(&2048u32.to_le_bytes());
    assert!(matches!(
        load_cvox_bytes(&huge_dims),
        Err(CvoxError::BudgetExceeded {
            kind: "total_voxels",
            ..
        })
    ));

    // 6. Custom tight decode limit rejects cleanly before allocation.
    let tight = CvoxDecodeLimits {
        max_axis: 16,
        max_voxels: 10,
        max_palette_entries: 16,
        max_payload_bytes: 1024,
    };
    assert!(matches!(
        load_cvox_bytes_with_limits(&bytes, tight),
        Err(CvoxError::BudgetExceeded {
            kind: "total_voxels",
            ..
        })
    ));

    // 7. Zero RLE count rejected (with valid CRC over modified body).
    let mut zero_run = bytes.clone();
    let payload_offset = CVOX_HEADER_BYTES + 3 * 6;
    zero_run[payload_offset..payload_offset + 4].copy_from_slice(&0u32.to_le_bytes());
    let new_crc = crc32fast::hash(&zero_run[CVOX_HEADER_BYTES..]);
    zero_run[36..40].copy_from_slice(&new_crc.to_le_bytes());
    assert!(matches!(
        load_cvox_bytes(&zero_run),
        Err(CvoxError::ZeroRleCount)
    ));

    // 8. Out-of-range palette index rejected (with valid CRC over modified body).
    let mut bad_pal = bytes.clone();
    bad_pal[payload_offset + 4..payload_offset + 8].copy_from_slice(&99u32.to_le_bytes());
    let bad_pal_crc = crc32fast::hash(&bad_pal[CVOX_HEADER_BYTES..]);
    bad_pal[36..40].copy_from_slice(&bad_pal_crc.to_le_bytes());
    assert!(matches!(
        load_cvox_bytes(&bad_pal),
        Err(CvoxError::PaletteIndexOutOfRange {
            index: 99,
            palette_count: 3
        })
    ));
}

#[test]
fn empty_field_and_optional_202a_cross_language_fixture() {
    let table = test_material_table_extended();
    let empty = VoxelField::new(0.125);
    let view = empty.view();
    assert!(BrickRange::from_field(&view).is_none());

    let batch = mesh_pages(&view, BrickRange::single([0, 0, 0]), 0, &table)
        .expect("empty field must produce empty batch");
    assert!(batch.pages.is_empty());
    assert!(batch.surfaces.is_empty());
    assert!(batch.positions.is_empty());
    assert!(batch.indices.is_empty());

    // Optional cross-language fixture check: only runs when 202a.json is present.
    let candidate = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("fixtures")
        .join("golden")
        .join("202a.json");
    if candidate.is_file() {
        let raw = std::fs::read_to_string(&candidate).expect("read optional 202a.json");
        let parsed: serde_json::Value =
            serde_json::from_str(&raw).expect("202a.json must be valid JSON");
        assert!(parsed.is_object(), "202a.json root must be a JSON object");
    }
}
