//! Integer-cell + millimeter-offset double-precision world coordinate space
//! (`WorldPos{map, cell, offset_mm}`, `to_local(origin)`, negative Euclidean
//! normalization, city-local/Godot axis conversion, and legacy map entry
//! version mapping) (Blueprint §3.5, Seat 406B).

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Exact size of one world grid cell in integer millimeters (`64.0 m`, or 16 x 4m bays).
pub const CELL_SIZE_MM: i64 = 64_000;

/// Exact size of one world grid cell in meters.
pub const CELL_SIZE_M: f64 = 64.0;

/// Millimeters per meter.
pub const MM_PER_METER: f64 = 1000.0;

/// Structured errors for world coordinate arithmetic and version mapping.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum WorldSpaceError {
    #[error("map identifier cannot be empty")]
    EmptyMapId,
    #[error("map mismatch: expected '{expected}', got '{actual}'")]
    MapMismatch { expected: String, actual: String },
    #[error("non-finite coordinate value on axis {axis}")]
    NonFiniteCoordinate { axis: String },
    #[error("integer overflow during world coordinate conversion")]
    CoordinateOverflow,
    #[error("unknown legacy map mapping for '{legacy_map_id}' v{version}")]
    UnknownLegacyMapping { legacy_map_id: String, version: u32 },
}

/// Normalize a single `(cell, offset_mm)` pair using Euclidean floor division so
/// `offset_mm` is strictly in `[0, CELL_SIZE_MM)` even for negative inputs.
pub fn normalize_axis_mm(cell: i64, offset_mm: i64) -> Result<(i64, i64), WorldSpaceError> {
    let carry = offset_mm.div_euclid(CELL_SIZE_MM);
    let rem = offset_mm.rem_euclid(CELL_SIZE_MM);
    let next_cell = cell
        .checked_add(carry)
        .ok_or(WorldSpaceError::CoordinateOverflow)?;
    Ok((next_cell, rem))
}

/// Convert a city-local blueprint coordinate (`+X East, +Y Up, +Z North`) into
/// right-handed Godot 3D (`+X East, +Y Up, -Z North`).
pub fn city_local_to_godot_m(city_m: [f64; 3]) -> [f64; 3] {
    [city_m[0], city_m[1], -city_m[2]]
}

/// Convert a right-handed Godot 3D coordinate back into city-local blueprint axes.
pub fn godot_to_city_local_m(godot_m: [f64; 3]) -> [f64; 3] {
    [godot_m[0], godot_m[1], -godot_m[2]]
}

/// Floating-origin anchor locked strictly to an integer cell boundary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldOrigin {
    pub map: String,
    pub cell: [i64; 3],
    pub revision: u64,
    pub barrier_tick: u64,
}

impl WorldOrigin {
    /// Construct a new integer-cell origin on `map`.
    pub fn new(map: impl Into<String>, cell: [i64; 3]) -> Result<Self, WorldSpaceError> {
        let map_str = map.into();
        if map_str.trim().is_empty() {
            return Err(WorldSpaceError::EmptyMapId);
        }
        Ok(Self {
            map: map_str,
            cell,
            revision: 0,
            barrier_tick: 0,
        })
    }

    /// Return the exact `WorldPos` at this origin (`offset_mm == [0, 0, 0]`).
    pub fn as_world_pos(&self) -> WorldPos {
        WorldPos {
            map: self.map.clone(),
            cell: self.cell,
            offset_mm: [0, 0, 0],
        }
    }
}

/// Canonical large-world position with integer cell coordinates and
/// Euclidean-normalized millimeter offset in `[0, CELL_SIZE_MM)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldPos {
    pub map: String,
    pub cell: [i64; 3],
    pub offset_mm: [i64; 3],
}

impl WorldPos {
    /// Construct and immediately normalize a `WorldPos`.
    pub fn new(
        map: impl Into<String>,
        cell: [i64; 3],
        offset_mm: [i64; 3],
    ) -> Result<Self, WorldSpaceError> {
        let map_str = map.into();
        if map_str.trim().is_empty() {
            return Err(WorldSpaceError::EmptyMapId);
        }
        let (cx, ox) = normalize_axis_mm(cell[0], offset_mm[0])?;
        let (cy, oy) = normalize_axis_mm(cell[1], offset_mm[1])?;
        let (cz, oz) = normalize_axis_mm(cell[2], offset_mm[2])?;
        Ok(Self {
            map: map_str,
            cell: [cx, cy, cz],
            offset_mm: [ox, oy, oz],
        })
    }

    /// Construct a canonical `WorldPos` from double-precision meters relative to map zero.
    pub fn from_meters(
        map: impl Into<String>,
        meters: [f64; 3],
    ) -> Result<Self, WorldSpaceError> {
        let axes = ["x", "y", "z"];
        let mut total_mm = [0i64; 3];
        for i in 0..3 {
            if !meters[i].is_finite() {
                return Err(WorldSpaceError::NonFiniteCoordinate { axis: axes[i].to_string() });
            }
            let scaled = (meters[i] * MM_PER_METER).round();
            if scaled < (i64::MIN as f64) || scaled > (i64::MAX as f64) {
                return Err(WorldSpaceError::CoordinateOverflow);
            }
            total_mm[i] = scaled as i64;
        }
        Self::new(map, [0, 0, 0], total_mm)
    }

    /// Return a freshly normalized copy of this `WorldPos`.
    pub fn normalized(&self) -> Result<Self, WorldSpaceError> {
        Self::new(self.map.clone(), self.cell, self.offset_mm)
    }

    /// Translate by an exact integer millimeter delta and normalize across cell boundaries.
    pub fn translate_mm(&self, delta_mm: [i64; 3]) -> Result<Self, WorldSpaceError> {
        let ox = self.offset_mm[0]
            .checked_add(delta_mm[0])
            .ok_or(WorldSpaceError::CoordinateOverflow)?;
        let oy = self.offset_mm[1]
            .checked_add(delta_mm[1])
            .ok_or(WorldSpaceError::CoordinateOverflow)?;
        let oz = self.offset_mm[2]
            .checked_add(delta_mm[2])
            .ok_or(WorldSpaceError::CoordinateOverflow)?;
        Self::new(self.map.clone(), self.cell, [ox, oy, oz])
    }

    /// Exact integer millimeter vector `self - other` using `i128` to prevent overflow.
    pub fn delta_mm(&self, other: &WorldPos) -> Result<[i128; 3], WorldSpaceError> {
        if self.map != other.map {
            return Err(WorldSpaceError::MapMismatch {
                expected: other.map.clone(),
                actual: self.map.clone(),
            });
        }
        let cell_mm = i128::from(CELL_SIZE_MM);
        let mut out = [0i128; 3];
        for i in 0..3 {
            let d_cell = i128::from(self.cell[i]) - i128::from(other.cell[i]);
            let d_off = i128::from(self.offset_mm[i]) - i128::from(other.offset_mm[i]);
            out[i] = d_cell * cell_mm + d_off;
        }
        Ok(out)
    }

    /// Project this `WorldPos` into local double-precision meters relative to `origin`.
    pub fn to_local(&self, origin: &WorldOrigin) -> Result<[f64; 3], WorldSpaceError> {
        let d_mm = self.delta_mm(&origin.as_world_pos())?;
        Ok([
            (d_mm[0] as f64) / MM_PER_METER,
            (d_mm[1] as f64) / MM_PER_METER,
            (d_mm[2] as f64) / MM_PER_METER,
        ])
    }

    /// Reconstruct a canonical `WorldPos` from a local meter offset relative to `origin`.
    pub fn from_local(
        origin: &WorldOrigin,
        local_m: [f64; 3],
    ) -> Result<Self, WorldSpaceError> {
        let axes = ["x", "y", "z"];
        let mut delta_mm = [0i64; 3];
        for i in 0..3 {
            if !local_m[i].is_finite() {
                return Err(WorldSpaceError::NonFiniteCoordinate { axis: axes[i].to_string() });
            }
            let scaled = (local_m[i] * MM_PER_METER).round();
            if scaled < (i64::MIN as f64) || scaled > (i64::MAX as f64) {
                return Err(WorldSpaceError::CoordinateOverflow);
            }
            delta_mm[i] = scaled as i64;
        }
        Self::new(origin.map.clone(), origin.cell, delta_mm)
    }
}

/// Versioned mapping from a legacy map entry or fixed hub anchor into Continent v2 `WorldPos`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyMapEntryMapping {
    pub legacy_map_id: String,
    pub legacy_version: u32,
    pub target_map: String,
    pub anchor_pos: WorldPos,
}

/// Registry mapping legacy map entries and fixed continent v2 hub sites without drift.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct ContinentV2MapRegistry {
    mappings: BTreeMap<(String, u32), LegacyMapEntryMapping>,
}

impl ContinentV2MapRegistry {
    pub fn new() -> Self {
        Self {
            mappings: BTreeMap::new(),
        }
    }

    pub fn register_legacy_mapping(
        &mut self,
        legacy_map_id: impl Into<String>,
        legacy_version: u32,
        anchor_pos: WorldPos,
    ) -> Result<(), WorldSpaceError> {
        let key_map = legacy_map_id.into();
        if key_map.trim().is_empty() {
            return Err(WorldSpaceError::EmptyMapId);
        }
        let norm = anchor_pos.normalized()?;
        let target_map = norm.map.clone();
        self.mappings.insert(
            (key_map.clone(), legacy_version),
            LegacyMapEntryMapping {
                legacy_map_id: key_map,
                legacy_version,
                target_map,
                anchor_pos: norm,
            },
        );
        Ok(())
    }

    /// Map a legacy map local coordinate (meters) into canonical Continent v2 `WorldPos`.
    pub fn map_legacy_entry(
        &self,
        legacy_map_id: &str,
        legacy_version: u32,
        legacy_local_m: [f64; 3],
    ) -> Result<WorldPos, WorldSpaceError> {
        let mapping = self
            .mappings
            .get(&(legacy_map_id.to_string(), legacy_version))
            .ok_or_else(|| WorldSpaceError::UnknownLegacyMapping {
                legacy_map_id: legacy_map_id.to_string(),
                version: legacy_version,
            })?;
        let axes = ["x", "y", "z"];
        let mut delta_mm = [0i64; 3];
        for i in 0..3 {
            if !legacy_local_m[i].is_finite() {
                return Err(WorldSpaceError::NonFiniteCoordinate { axis: axes[i].to_string() });
            }
            delta_mm[i] = (legacy_local_m[i] * MM_PER_METER).round() as i64;
        }
        mapping.anchor_pos.translate_mm(delta_mm)
    }
}
