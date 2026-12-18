//! Godot `Node3D` projection wrapper exposing `.cvox` loading (both direct PCK bytes
//! and legacy OS path), 3D greedy box colliders, 3D occupancy/SDF byte grid export,
//! and read-only runtime epoch/revision binding. Never acts as a second authoritative ledger.

use godot::prelude::*;
use seed_core::cvox::CvoxModel;
use seed_core::serde_json::{self, Map, Value};
use seed_core::voxel_field::VoxelField;

#[derive(GodotClass)]
#[class(base=Node3D)]
pub struct SeedWorldNode {
    base: Base<Node3D>,
    field: VoxelField,
    bound_epoch: u64,
    bound_revision: u64,
}

#[godot_api]
impl INode3D for SeedWorldNode {
    fn init(base: Base<Node3D>) -> Self {
        Self {
            base,
            field: VoxelField::new(0.125),
            bound_epoch: 0,
            bound_revision: 0,
        }
    }
}

#[godot_api]
impl SeedWorldNode {
    /// Bind this read-only voxel projection node to the authoritative `SeedRuntimeNode`
    /// epoch and revision.
    #[func]
    pub fn bind_runtime_epoch(&mut self, epoch: i64, rev: i64) -> bool {
        if epoch < 0 || rev < 0 {
            return false;
        }
        self.bound_epoch = epoch as u64;
        self.bound_revision = rev as u64;
        true
    }

    /// Return the bound authoritative runtime epoch.
    #[func]
    pub fn get_bound_epoch(&self) -> i64 {
        self.bound_epoch as i64
    }

    /// Return the bound authoritative runtime revision.
    #[func]
    pub fn get_bound_revision(&self) -> i64 {
        self.bound_revision as i64
    }

    /// Explicitly declare that this node is a read-only projection / command builder
    /// and never an authoritative world writer.
    #[func]
    pub fn is_authoritative_writer(&self) -> bool {
        false
    }

    /// Construct a canonical Command JSON envelope targeting `SeedRuntimeNode.submit`.
    #[func]
    pub fn build_command_envelope_json(
        &self,
        command_id: GString,
        kind: GString,
        body_json: GString,
    ) -> GString {
        build_envelope_json(
            "SeedWorldNode",
            self.bound_epoch,
            self.bound_revision,
            &command_id.to_string(),
            &kind.to_string(),
            &body_json.to_string(),
        )
    }

    /// Load a `.cvox` v1 binary buffer directly from Godot PCK (`FileAccess.get_file_as_bytes`)
    /// into the local voxel projection field and return a structured JSON status payload.
    /// On decode or CRC32 failure, leaves the existing field untouched.
    #[func]
    pub fn load_cvox_bytes(&mut self, bytes: PackedByteArray) -> GString {
        let slice = bytes.as_slice();
        if slice.is_empty() {
            return cvox_error_json("invalid_schema", "empty cvox byte buffer", self.bound_epoch, self.bound_revision);
        }
        match CvoxModel::decode(slice) {
            Ok(model) => {
                self.field = VoxelField::from_cvox(&model, 0);
                let mut map = Map::new();
                map.insert("ok".to_string(), Value::Bool(true));
                map.insert("code".to_string(), Value::String("ok".to_string()));
                map.insert(
                    "voxel_size_meters".to_string(),
                    Value::from(self.field.voxel_size_meters()),
                );
                map.insert(
                    "brick_count".to_string(),
                    Value::from(self.field.brick_count() as u64),
                );
                map.insert(
                    "solid_voxel_count".to_string(),
                    Value::from(self.field.solid_voxel_count() as u64),
                );
                map.insert("epoch".to_string(), Value::from(self.bound_epoch));
                map.insert("rev".to_string(), Value::from(self.bound_revision));
                let json = Value::Object(map).to_string();
                GString::from(json.as_str())
            }
            Err(err) => {
                godot_error!("SeedWorldNode::load_cvox_bytes failed: {}", err);
                cvox_error_json(
                    "invalid_schema",
                    &err.to_string(),
                    self.bound_epoch,
                    self.bound_revision,
                )
            }
        }
    }

    /// Legacy alias for loading a `.cvox` v1 file from an OS filesystem path.
    #[func]
    pub fn load_cvox(&mut self, path: GString) -> bool {
        self.load_cvox_file(path)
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

fn cvox_error_json(code: &str, detail: &str, epoch: u64, rev: u64) -> GString {
    let mut map = Map::new();
    map.insert("ok".to_string(), Value::Bool(false));
    map.insert("code".to_string(), Value::String(code.to_string()));
    map.insert("error".to_string(), Value::String(detail.to_string()));
    map.insert("epoch".to_string(), Value::from(epoch));
    map.insert("rev".to_string(), Value::from(rev));
    let json = Value::Object(map).to_string();
    GString::from(json.as_str())
}

fn build_envelope_json(
    source_node: &str,
    bound_epoch: u64,
    bound_rev: u64,
    command_id: &str,
    kind: &str,
    body_json: &str,
) -> GString {
    let cid = command_id.trim();
    let k = kind.trim();
    if cid.is_empty() || k.is_empty() {
        let mut err = Map::new();
        err.insert("ok".to_string(), Value::Bool(false));
        err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
        err.insert(
            "error".to_string(),
            Value::String("command_id and kind must be non-empty".to_string()),
        );
        let json = Value::Object(err).to_string();
        return GString::from(json.as_str());
    }
    let body_val: Value = if body_json.trim().is_empty() {
        Value::Object(Map::new())
    } else {
        match serde_json::from_str(body_json) {
            Ok(v) => v,
            Err(parse_err) => {
                let mut err = Map::new();
                err.insert("ok".to_string(), Value::Bool(false));
                err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
                err.insert(
                    "error".to_string(),
                    Value::String(format!("invalid body_json: {parse_err}")),
                );
                let json = Value::Object(err).to_string();
                return GString::from(json.as_str());
            }
        }
    };

    let mut scope = Map::new();
    scope.insert("epoch".to_string(), Value::from(bound_epoch));

    let mut env = Map::new();
    env.insert("v".to_string(), Value::from(1_u64));
    env.insert("scope".to_string(), Value::Object(scope));
    env.insert("commandId".to_string(), Value::String(cid.to_string()));
    env.insert("expectedRev".to_string(), Value::from(bound_rev));
    env.insert("kind".to_string(), Value::String(k.to_string()));
    env.insert(
        "sourceNode".to_string(),
        Value::String(source_node.to_string()),
    );
    env.insert("body".to_string(), body_val);

    let json = Value::Object(env).to_string();
    GString::from(json.as_str())
}
