use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use super::{
    neighbors, region_at, InstanceData, LandformCatalog, LandformError, LandformInstance,
    LandformProtection, LandformSample,
};
use crate::world_gen::RegionCoord;

const SAVE_VERSION: u32 = 1;

/// A validated, world-space index. It is built before terrain tiles are sampled.
#[derive(Debug, Clone)]
pub struct LandformField {
    world_seed: u64,
    instances: Vec<LandformInstance>,
    by_region: BTreeMap<RegionCoord, Vec<usize>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Save<'a> {
    schema_version: u32,
    world_seed: u64,
    instances: Vec<&'a InstanceData>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SavedField {
    schema_version: u32,
    world_seed: u64,
    instances: Vec<InstanceData>,
}

impl LandformField {
    /// Admit the complete set atomically. Manual and restored sites use the same guards.
    pub fn from_instances(
        world_seed: u64,
        mut instances: Vec<LandformInstance>,
        protection: &LandformProtection,
    ) -> Result<Self, LandformError> {
        instances.sort_unstable_by(|a, b| a.id().cmp(b.id()));
        let mut by_region = BTreeMap::<RegionCoord, Vec<usize>>::new();
        let mut seen_ids = BTreeSet::new();
        for (index, instance) in instances.iter().enumerate() {
            if instance.world_seed != world_seed {
                return Err(LandformError::WrongWorld);
            }
            if !seen_ids.insert(instance.id()) {
                return Err(LandformError::DuplicateInstance(instance.id().to_owned()));
            }
            if let Some(id) = protection.conflict(instance) {
                return Err(LandformError::Protected {
                    id: instance.id().to_owned(),
                    protected_id: id.to_owned(),
                });
            }
            let conflict = neighbors(instance.region())
                .filter_map(|r| by_region.get(&r))
                .flatten()
                .map(|&other| &instances[other])
                .find(|other| instance.overlaps(other));
            if let Some(other) = conflict {
                return Err(LandformError::Overlap {
                    left: other.id().to_owned(),
                    right: instance.id().to_owned(),
                });
            }
            by_region.entry(instance.region()).or_default().push(index);
        }
        Ok(Self {
            world_seed,
            instances,
            by_region,
        })
    }

    pub fn instances(&self) -> &[LandformInstance] {
        &self.instances
    }

    /// Compact canonical save. Saved recipe parameters and pose are reused during load.
    pub fn to_json_string(&self) -> Result<String, LandformError> {
        Ok(serde_json::to_string(&Save {
            schema_version: SAVE_VERSION,
            world_seed: self.world_seed,
            instances: self.instances.iter().map(|i| &i.data).collect(),
        })?)
    }

    pub fn from_json_str(
        json: &str,
        expected_world_seed: u64,
        catalog: &LandformCatalog,
        protection: &LandformProtection,
    ) -> Result<Self, LandformError> {
        let save: SavedField = serde_json::from_str(json)?;
        if save.schema_version != SAVE_VERSION {
            return Err(LandformError::SaveVersion(save.schema_version));
        }
        if save.world_seed != expected_world_seed {
            return Err(LandformError::WrongWorld);
        }
        let instances = save
            .instances
            .into_iter()
            .map(|data| LandformInstance::restore(save.world_seed, data, catalog))
            .collect::<Result<Vec<_>, _>>()?;
        Self::from_instances(save.world_seed, instances, protection)
    }

    pub fn sample(&self, at_xz_m: [f64; 2]) -> Option<LandformSample<'_>> {
        neighbors(region_at(at_xz_m)?)
            .filter_map(|r| self.by_region.get(&r))
            .flatten()
            .find_map(|&index| self.instances[index].sample(at_xz_m))
    }

    pub fn surface_m(&self, at_xz_m: [f64; 2], base_surface_m: f64) -> f64 {
        self.sample(at_xz_m)
            .map_or(base_surface_m, |sample| sample.surface_m(base_surface_m))
    }

    pub fn density_m(&self, [x, y, z]: [f64; 3], base_surface_m: f64) -> f64 {
        self.sample([x, z]).map_or(base_surface_m - y, |sample| {
            sample.density_m(base_surface_m, y)
        })
    }

    /// All tiles at a given LOD use the same lattice pitch. Adjacent tiles include their
    /// common vertex row and derive its coordinates from the same global integer indices.
    pub fn tile(
        &self,
        tile_xz: [i32; 2],
        cells_per_edge: u16,
        pitch_m: f64,
    ) -> Result<LandformTile<'_>, LandformError> {
        if cells_per_edge == 0 || !pitch_m.is_finite() || pitch_m <= 0.0 {
            return Err(LandformError::InvalidTile);
        }
        let tile = LandformTile {
            field: self,
            origin_cell_xz: tile_xz.map(|coord| i64::from(coord) * i64::from(cells_per_edge)),
            cells_per_edge,
            pitch_m,
        };
        if region_at(tile.coordinate(0, 0)).is_none()
            || region_at(tile.coordinate(cells_per_edge, cells_per_edge)).is_none()
        {
            return Err(LandformError::InvalidTile);
        }
        Ok(tile)
    }
}

pub struct LandformTile<'a> {
    field: &'a LandformField,
    origin_cell_xz: [i64; 2],
    cells_per_edge: u16,
    pitch_m: f64,
}

impl<'a> LandformTile<'a> {
    fn coordinate(&self, x: u16, z: u16) -> [f64; 2] {
        [
            (self.origin_cell_xz[0] + i64::from(x)) as f64 * self.pitch_m,
            (self.origin_cell_xz[1] + i64::from(z)) as f64 * self.pitch_m,
        ]
    }

    pub fn vertex_xz_m(&self, x: u16, z: u16) -> Option<[f64; 2]> {
        (x <= self.cells_per_edge && z <= self.cells_per_edge).then(|| self.coordinate(x, z))
    }

    pub fn sample_vertex(&self, x: u16, z: u16) -> Option<LandformSample<'a>> {
        self.field.sample(self.vertex_xz_m(x, z)?)
    }
}
