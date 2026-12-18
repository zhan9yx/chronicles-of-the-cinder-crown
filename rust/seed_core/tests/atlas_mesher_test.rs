//! Integration tests for the deterministic runtime voxel chunk atlas mesher
//! (`seed_core::atlas_mesher`).

use seed_core::atlas_mesher::{
    RenderBucket, build_chunk_atlas_mesh, classify_render_bucket, pack_rgb,
};
use seed_core::material::{SemanticMaterial, SemanticMaterialTable};
use seed_core::voxel_field::{VoxelCell, VoxelField};

/// Build a material table containing stone (Opaque), glass (Translucent),
/// and emissive_rune (Emissive) without relying on working-directory file paths.
fn test_material_table() -> SemanticMaterialTable {
    let mut table = SemanticMaterialTable::builtin_defaults();
    table.materials.push(SemanticMaterial {
        id: 17,
        key: "glass".to_string(),
        density_kg_m3: 2500.0,
        flammability01: 0.0,
        burn_temp_c: 9999.0,
        conductivity01: 0.0,
        thermal_conductivity: 1.05,
        hardness01: 0.62,
        buoyancy_factor: 0.0,
        absorbency01: 0.0,
        fluid_permeable: false,
        is_fluid_placeholder: false,
        sound_group: "glass".to_string(),
    });
    table.materials.push(SemanticMaterial {
        id: 18,
        key: "emissive_rune".to_string(),
        density_kg_m3: 2400.0,
        flammability01: 0.0,
        burn_temp_c: 9999.0,
        conductivity01: 0.65,
        thermal_conductivity: 4.2,
        hardness01: 0.78,
        buoyancy_factor: 0.0,
        absorbency01: 0.0,
        fluid_permeable: false,
        is_fluid_placeholder: false,
        sound_group: "crystal".to_string(),
    });
    table
}

/// Sample an RGBA texel at integer coordinates `(tx, ty)` from a packed atlas buffer.
fn sample_atlas_rgba(buf: &[u8], atlas_width: u32, tx: u32, ty: u32) -> [u8; 4] {
    let offset = ((ty * atlas_width + tx) * 4) as usize;
    [
        buf[offset],
        buf[offset + 1],
        buf[offset + 2],
        buf[offset + 3],
    ]
}

#[test]
fn checkerboard_16x16_merges_top_to_single_quad_and_preserves_rgb() {
    let materials = test_material_table();
    let stone_id = materials.resolve_key("stone").expect("stone material").id;

    let color_a = [212u8, 64u8, 48u8];
    let color_b = [44u8, 128u8, 224u8];
    let packed_a = pack_rgb(color_a[0], color_a[1], color_a[2]);
    let packed_b = pack_rgb(color_b[0], color_b[1], color_b[2]);

    let mut field = VoxelField::new(0.125);
    for z in 0..16 {
        for x in 0..16 {
            let color = if (x + z) % 2 == 0 { packed_a } else { packed_b };
            field.set_voxel(x, 0, z, VoxelCell::solid(color, stone_id));
        }
    }

    let mesh = build_chunk_atlas_mesh(&field, [0, 0, 0], 16, 1, &materials);

    // 16x16 single layer: 256 top + 256 bottom + 4*16 sides = 576 exposed faces.
    // Pure-geometry greedy merge collapses all 6 sides to 1 quad each (6 total).
    assert_eq!(mesh.exposed_faces, 576);
    assert_eq!(mesh.merged_quads, 6);
    assert!(mesh.merged_quads < mesh.exposed_faces);
    assert_eq!(mesh.positions.len(), (mesh.merged_quads as usize) * 4);
    assert_eq!(mesh.normals.len(), mesh.positions.len());
    assert_eq!(mesh.uvs.len(), mesh.positions.len());
    assert_eq!(mesh.indices.len(), (mesh.merged_quads as usize) * 6);

    assert!(mesh.atlas_width >= 16 && mesh.atlas_width.is_power_of_two());
    assert!(mesh.atlas_height >= 16 && mesh.atlas_height.is_power_of_two());
    assert_eq!(
        mesh.albedo_ao_rgba.len(),
        (mesh.atlas_width * mesh.atlas_height * 4) as usize
    );
    assert_eq!(mesh.mat_id_rgba.len(), mesh.albedo_ao_rgba.len());

    // Find all top-face (+Y) vertices: must be exactly 1 quad (4 vertices).
    let top_vertex_indices: Vec<usize> = mesh
        .normals
        .iter()
        .enumerate()
        .filter_map(|(i, n)| {
            if (n[1] - 1.0).abs() < 1e-5 {
                Some(i)
            } else {
                None
            }
        })
        .collect();
    assert_eq!(
        top_vertex_indices.len(),
        4,
        "16x16 checkerboard top plane must merge into 1 quad (4 vertices)"
    );

    // Verify UV inset and exact RGB reconstruction for every one of the 16x16 top texels.
    let uv0 = mesh.uvs[top_vertex_indices[0]];
    let uv2 = mesh.uvs[top_vertex_indices[2]];
    assert!(uv0[0] > 0.0 && uv0[1] > 0.0);
    assert!(uv2[0] < 1.0 && uv2[1] < 1.0);

    for dv in 0..16u32 {
        for du in 0..16u32 {
            let tu = (du as f32 + 0.5) / 16.0;
            let tv = (dv as f32 + 0.5) / 16.0;
            let u = uv0[0] + tu * (uv2[0] - uv0[0]);
            let v = uv0[1] + tv * (uv2[1] - uv0[1]);
            let tx = (u * mesh.atlas_width as f32).floor() as u32;
            let ty = (v * mesh.atlas_height as f32).floor() as u32;

            let rgba = sample_atlas_rgba(&mesh.albedo_ao_rgba, mesh.atlas_width, tx, ty);
            let expected_rgb = if (du + dv) % 2 == 0 { color_a } else { color_b };
            assert_eq!(
                [rgba[0], rgba[1], rgba[2]],
                expected_rgb,
                "checkerboard texel ({du}, {dv}) RGB mismatch"
            );
            assert_eq!(rgba[3], 255, "unoccluded flat top plane must have full AO 255");

            let mat_rgba = sample_atlas_rgba(&mesh.mat_id_rgba, mesh.atlas_width, tx, ty);
            assert_eq!(mat_rgba[0], stone_id as u8);
            assert_eq!(mat_rgba[3], 0, "stone should have zero emission");
        }
    }
}

#[test]
fn lod_step_1_vs_lod_step_2_downsampling_reduces_exposed_faces() {
    let materials = test_material_table();
    let stone_id = materials.resolve_key("stone").expect("stone material").id;
    let color = pack_rgb(140, 145, 152);

    // Build a 16x16 stepped terrain with 1-voxel-wide ridges so LOD 2 simplifies geometry.
    let mut field = VoxelField::new(0.125);
    for z in 0..16 {
        for x in 0..16 {
            let height = 2 + ((x / 2 + z / 2) % 4) + (x % 2);
            for y in 0..height {
                field.set_voxel(x, y, z, VoxelCell::solid(color, stone_id));
            }
        }
    }

    let mesh_lod1 = build_chunk_atlas_mesh(&field, [0, 0, 0], 16, 1, &materials);
    let mesh_lod2 = build_chunk_atlas_mesh(&field, [0, 0, 0], 16, 2, &materials);

    assert!(mesh_lod1.exposed_faces > 0);
    assert!(mesh_lod2.exposed_faces > 0);
    assert!(
        mesh_lod2.exposed_faces < mesh_lod1.exposed_faces,
        "lod_step=2 ({}) must have fewer exposed faces than lod_step=1 ({})",
        mesh_lod2.exposed_faces,
        mesh_lod1.exposed_faces
    );

    assert_eq!(mesh_lod2.positions.len(), (mesh_lod2.merged_quads as usize) * 4);
    assert_eq!(mesh_lod2.indices.len(), (mesh_lod2.merged_quads as usize) * 6);
    assert!(mesh_lod2.atlas_width >= 16 && mesh_lod2.atlas_width.is_power_of_two());
    assert!(mesh_lod2.atlas_height >= 16 && mesh_lod2.atlas_height.is_power_of_two());
}

#[test]
fn empty_chunk_and_invalid_params_return_empty_mesh_without_panic() {
    let materials = test_material_table();
    let empty_field = VoxelField::new(0.125);

    for (origin, size, step) in [
        ([0, 0, 0], 16, 1),
        ([-32, -16, -32], 16, 2),
        ([0, 0, 0], 0, 1),
        ([0, 0, 0], 16, 0),
        ([0, 0, 0], -8, 1),
        ([0, 0, 0], 16, -2),
    ] {
        let mesh = build_chunk_atlas_mesh(&empty_field, origin, size, step, &materials);
        assert!(mesh.positions.is_empty());
        assert!(mesh.normals.is_empty());
        assert!(mesh.uvs.is_empty());
        assert!(mesh.indices.is_empty());
        assert!(mesh.albedo_ao_rgba.is_empty());
        assert!(mesh.mat_id_rgba.is_empty());
        assert_eq!(mesh.atlas_width, 0);
        assert_eq!(mesh.atlas_height, 0);
        assert_eq!(mesh.exposed_faces, 0);
        assert_eq!(mesh.merged_quads, 0);
    }
}

#[test]
fn distinct_render_buckets_do_not_merge_across_boundaries() {
    let materials = test_material_table();
    let stone_id = materials.resolve_key("stone").expect("stone material").id;
    let glass_id = materials.resolve_key("glass").expect("glass material").id;
    let rune_id = materials
        .resolve_key("emissive_rune")
        .expect("emissive_rune material")
        .id;

    assert_eq!(
        classify_render_bucket(stone_id, &materials),
        RenderBucket::Opaque
    );
    assert_eq!(
        classify_render_bucket(glass_id, &materials),
        RenderBucket::Translucent
    );
    assert_eq!(
        classify_render_bucket(rune_id, &materials),
        RenderBucket::Emissive
    );

    // Build a 12x1x4 single-layer strip with 3 adjacent 4x4 bands:
    // x in 0..4 -> stone (Opaque), x in 4..8 -> glass (Translucent), x in 8..12 -> emissive_rune (Emissive).
    let mut field = VoxelField::new(0.125);
    for z in 0..4 {
        for x in 0..12 {
            let (mat_id, rgb) = if x < 4 {
                (stone_id, pack_rgb(120, 120, 125))
            } else if x < 8 {
                (glass_id, pack_rgb(175, 220, 240))
            } else {
                (rune_id, pack_rgb(255, 165, 40))
            };
            field.set_voxel(x, 0, z, VoxelCell::solid(rgb, mat_id));
        }
    }

    let mesh = build_chunk_atlas_mesh(&field, [0, 0, 0], 16, 1, &materials);

    // Top face (+Y) must stay split into 3 separate quads (12 vertices), never merged into 1.
    let top_vertex_count = mesh
        .normals
        .iter()
        .filter(|n| (n[1] - 1.0).abs() < 1e-5)
        .count();
    assert_eq!(
        top_vertex_count, 12,
        "stone, glass, and emissive_rune bands must produce 3 separate top quads (12 vertices)"
    );

    // Verify emissive_rune texels carry non-zero emission in mat_id_rgba alpha channel.
    let has_emissive_texel = mesh
        .mat_id_rgba
        .chunks_exact(4)
        .any(|px| px[0] == rune_id as u8 && px[3] > 0);
    assert!(
        has_emissive_texel,
        "emissive_rune texels must encode non-zero emission in mat_id_rgba alpha"
    );
}

#[test]
fn neighborhood_ao_darkens_inner_corner_relative_to_open_plane() {
    let materials = test_material_table();
    let stone_id = materials.resolve_key("stone").expect("stone material").id;
    let color = pack_rgb(180, 180, 180);

    // Build a 4x1x4 floor at y=0 plus a vertical wall at x=0, y=1, z in 0..4.
    // The floor cell at (1, 0, 1) is adjacent to the wall at (0, 1, 1), so its baked AO
    // must be darker than the open floor cell at (3, 0, 3).
    let mut field = VoxelField::new(0.125);
    for z in 0..4 {
        for x in 0..4 {
            field.set_voxel(x, 0, z, VoxelCell::solid(color, stone_id));
        }
        field.set_voxel(0, 1, z, VoxelCell::solid(color, stone_id));
    }

    let mesh = build_chunk_atlas_mesh(&field, [0, 0, 0], 8, 1, &materials);
    let mut min_ao = 255u8;
    let mut max_ao = 0u8;
    for px in mesh.albedo_ao_rgba.chunks_exact(4) {
        if px[0] == 180 && px[1] == 180 && px[2] == 180 {
            min_ao = min_ao.min(px[3]);
            max_ao = max_ao.max(px[3]);
        }
    }
    assert_eq!(max_ao, 255, "open exposed faces should have full AO 255");
    assert!(
        min_ao < 255,
        "wall-adjacent crease voxel must receive baked AO darkening (< 255)"
    );
}
