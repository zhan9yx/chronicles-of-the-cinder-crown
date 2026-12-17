//! Godot `Node3D` wrapper exposing `.cvox` loading, 3D greedy box colliders,
//! and 3D occupancy/SDF byte grid export for MLS-MPM collision shaders.

use godot::prelude::*;
use seed_core::cvox::CvoxModel;
use seed_core::voxel_field::VoxelField;

#[derive(GodotClass)]
#[class(base=Node3D)]
pub struct SeedWorldNode {
    base: Base<Node3D>,
    field: VoxelField,
}

#[godot_api]
impl INode3D for SeedWorldNode {
    fn init(base: Base<Node3D>) -> Self {
        Self {
            base,
            field: VoxelField::new(0.125),
        }
    }
}

#[godot_api]
impl SeedWorldNode {
    /// Load a `.cvox` v1 binary buffer into the sparse voxel world.
    /// Returns `true` on success, `false` if validation or CRC32 check fails.
    #[func]
    pub fn load_cvox_bytes(&mut self, bytes: PackedByteArray) -> bool {
        match CvoxModel::decode(bytes.as_slice()) {
            Ok(model) => {
                self.field = VoxelField::from_cvox(&model, 0);
                true
            }
            Err(err) => {
                godot_error!("SeedWorldNode::load_cvox_bytes failed: {}", err);
                false
            }
        }
    }

    /// Load a `.cvox` v1 file from an OS filesystem path into the sparse voxel world.
    #[func]
    pub fn load_cvox_file(&mut self, path: GString) -> bool {
        let path_str = path.to_string();
        match CvoxModel::from_file(path_str) {
            Ok(model) => {
                self.field = VoxelField::from_cvox(&model, 0);
                true
            }
            Err(err) => {
                godot_error!("SeedWorldNode::load_cvox_file failed: {}", err);
                false
            }
        }
    }

    /// Export 3D greedy-merged solid collider boxes as Godot `Aabb` entries
    /// ready for Jolt `BoxShape3D` generation.
    #[func]
    pub fn export_greedy_collider_aabbs(&self) -> Array<Aabb> {
        let colliders = self.field.build_greedy_colliders();
        let mut out: Array<Aabb> = Array::new();
        for c in colliders {
            let half = [
                c.size_meters[0] * 0.5,
                c.size_meters[1] * 0.5,
                c.size_meters[2] * 0.5,
            ];
            let pos = Vector3::new(
                c.center_meters[0] - half[0],
                c.center_meters[1] - half[1],
                c.center_meters[2] - half[2],
            );
            let size = Vector3::new(c.size_meters[0], c.size_meters[1], c.size_meters[2]);
            out.push(Aabb::new(pos, size));
        }
        out
    }

    /// Export a 3D quantized occupancy/SDF byte stream (`y * (dx * dz) + z * dx + x`)
    /// for MLS-MPM compute shader collision sampling.
    #[func]
    pub fn export_occupancy_sdf(
        &self,
        origin: Vector3,
        dims: Vector3i,
        cell_size: f32,
    ) -> PackedByteArray {
        if dims.x <= 0 || dims.y <= 0 || dims.z <= 0 {
            return PackedByteArray::new();
        }
        let sdf = self.field.export_occupancy_sdf(
            [origin.x, origin.y, origin.z],
            [dims.x as u32, dims.y as u32, dims.z as u32],
            cell_size,
        );
        PackedByteArray::from(sdf.as_slice())
    }

    #[func]
    pub fn voxel_size_meters(&self) -> f32 {
        self.field.voxel_size_meters()
    }

    #[func]
    pub fn brick_count(&self) -> i64 {
        self.field.brick_count() as i64
    }

    #[func]
    pub fn solid_voxel_count(&self) -> i64 {
        self.field.solid_voxel_count() as i64
    }
}
