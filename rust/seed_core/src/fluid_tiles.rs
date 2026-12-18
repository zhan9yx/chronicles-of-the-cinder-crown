//! Sparse 3D MPM active tile lifecycle, half-open cell ownership, quality-tier
//! budgets, camera/zone tile selection, and migration integrity tracking (`206B`).
//!
//! All world-to-tile coordinate mappings use Euclidean division (`div_euclid` /
//! `rem_euclid`) and strict half-open `[min, max)` intervals so every world cell
//! belongs to at most one tile interior across positive and negative coordinates.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Quadratic B-spline kernel half-width in grid cells.
pub const QUADRATIC_BSPLINE_HALF_WIDTH_CELLS: i32 = 2;

/// Default tile interior side length in grid cells.
pub const DEFAULT_TILE_CELLS: i32 = 16;

/// Maximum per-axis tile radius expanded from a single `FluidActivityZone` to
/// prevent runaway allocation on pathological inputs.
const MAX_ZONE_TILE_SPAN: i32 = 16;

/// Unique sparse tile coordinate supporting negative coordinates and stacked
/// vertical layers at the same `(x, z)` via distinct `y` or `domain`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileKey {
    pub domain: u32,
    pub level: u8,
    pub x: i32,
    pub y: i32,
    pub z: i32,
}

impl TileKey {
    /// Construct a new `TileKey`.
    pub const fn new(domain: u32, level: u8, x: i32, y: i32, z: i32) -> Self {
        Self {
            domain,
            level,
            x,
            y,
            z,
        }
    }

    /// Return the adjacent `TileKey` offset by `(dx, dy, dz)` in the same domain and level.
    pub const fn neighbor(self, dx: i32, dy: i32, dz: i32) -> Self {
        Self {
            domain: self.domain,
            level: self.level,
            x: self.x.saturating_add(dx),
            y: self.y.saturating_add(dy),
            z: self.z.saturating_add(dz),
        }
    }

    /// Return the 6 face-adjacent neighbor keys in deterministic `(-X, +X, -Y, +Y, -Z, +Z)` order.
    pub const fn face_neighbors(self) -> [Self; 6] {
        [
            self.neighbor(-1, 0, 0),
            self.neighbor(1, 0, 0),
            self.neighbor(0, -1, 0),
            self.neighbor(0, 1, 0),
            self.neighbor(0, 0, -1),
            self.neighbor(0, 0, 1),
        ]
    }
}

/// Lifecycle state of an MPM fluid tile in the active pool.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum TileState {
    Idle,
    Warming,
    Active,
    HandingOff,
    Reclaiming,
}

impl TileState {
    /// Returns `true` if transitioning from `self` to `next` is a legal lifecycle step:
    /// `Idle -> Warming -> Active -> HandingOff -> Reclaiming -> Idle`, plus `Warming -> Reclaiming`.
    pub const fn can_transition_to(self, next: Self) -> bool {
        matches!(
            (self, next),
            (Self::Idle, Self::Warming)
                | (Self::Warming, Self::Active)
                | (Self::Warming, Self::Reclaiming)
                | (Self::Active, Self::HandingOff)
                | (Self::HandingOff, Self::Reclaiming)
                | (Self::Reclaiming, Self::Idle)
        )
    }

    /// Attempt to transition from `self` to `next`, returning an error on illegal transitions.
    pub fn try_transition(self, next: Self) -> Result<Self, TileError> {
        if self.can_transition_to(next) {
            Ok(next)
        } else {
            Err(TileError::IllegalStateTransition {
                from: self,
                to: next,
            })
        }
    }

    /// Returns `true` when the tile currently occupies a pool slot (`!= Idle`).
    pub const fn is_resident(self) -> bool {
        !matches!(self, Self::Idle)
    }

    /// Returns `true` when the tile is actively stepping 3D MPM (`Active`).
    pub const fn is_active(self) -> bool {
        matches!(self, Self::Active)
    }

    /// Canonical snake_case state name matching GDScript `FluidTilePool`.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Idle => "idle",
            Self::Warming => "warming",
            Self::Active => "active",
            Self::HandingOff => "handing_off",
            Self::Reclaiming => "reclaiming",
        }
    }
}

/// Errors produced by tile lifecycle transitions or migration integrity checks.
#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum TileError {
    #[error("illegal tile state transition: {from:?} -> {to:?}")]
    IllegalStateTransition { from: TileState, to: TileState },
    #[error("duplicate particle id registered: {0}")]
    DuplicateParticleId(u64),
    #[error("particle id not found: {0}")]
    ParticleNotFound(u64),
    #[error("invalid negative particle mass: {0} mg")]
    InvalidParticleMass(i64),
    #[error("cell {cell:?} is outside interior of tile {tile:?}")]
    CellOutsideTileInterior { cell: [i32; 3], tile: TileKey },
    #[error("target tile {0:?} is not active for migration")]
    TargetTileInactive(TileKey),
}

/// Strict half-open 3D cell interval `[min_cell, max_cell_exclusive)`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileBounds {
    pub min_cell: [i32; 3],
    pub max_cell_exclusive: [i32; 3],
}

impl TileBounds {
    /// Construct interior half-open bounds `[key * tile_cells, (key + 1) * tile_cells)`.
    pub const fn from_tile_key(key: TileKey, tile_cells: i32) -> Self {
        let size = if tile_cells > 0 { tile_cells } else { 1 };
        let min_x = key.x.saturating_mul(size);
        let min_y = key.y.saturating_mul(size);
        let min_z = key.z.saturating_mul(size);
        Self {
            min_cell: [min_x, min_y, min_z],
            max_cell_exclusive: [
                min_x.saturating_add(size),
                min_y.saturating_add(size),
                min_z.saturating_add(size),
            ],
        }
    }

    /// Expand bounds symmetrically by `halo_cells` in all 6 directions.
    pub const fn expand(self, halo_cells: i32) -> Self {
        let h = if halo_cells > 0 { halo_cells } else { 0 };
        Self {
            min_cell: [
                self.min_cell[0].saturating_sub(h),
                self.min_cell[1].saturating_sub(h),
                self.min_cell[2].saturating_sub(h),
            ],
            max_cell_exclusive: [
                self.max_cell_exclusive[0].saturating_add(h),
                self.max_cell_exclusive[1].saturating_add(h),
                self.max_cell_exclusive[2].saturating_add(h),
            ],
        }
    }

    /// Returns `true` iff `cell` lies strictly within `[min_cell, max_cell_exclusive)`.
    #[inline]
    pub const fn contains_cell(&self, cell: [i32; 3]) -> bool {
        cell[0] >= self.min_cell[0]
            && cell[0] < self.max_cell_exclusive[0]
            && cell[1] >= self.min_cell[1]
            && cell[1] < self.max_cell_exclusive[1]
            && cell[2] >= self.min_cell[2]
            && cell[2] < self.max_cell_exclusive[2]
    }

    /// Returns `true` iff two half-open intervals share at least one cell.
    #[inline]
    pub const fn overlaps(&self, other: &Self) -> bool {
        self.min_cell[0] < other.max_cell_exclusive[0]
            && other.min_cell[0] < self.max_cell_exclusive[0]
            && self.min_cell[1] < other.max_cell_exclusive[1]
            && other.min_cell[1] < self.max_cell_exclusive[1]
            && self.min_cell[2] < other.max_cell_exclusive[2]
            && other.min_cell[2] < self.max_cell_exclusive[2]
    }

    /// Side lengths `[dx, dy, dz]` in cells.
    pub const fn dimensions(&self) -> [i32; 3] {
        [
            self.max_cell_exclusive[0].saturating_sub(self.min_cell[0]),
            self.max_cell_exclusive[1].saturating_sub(self.min_cell[1]),
            self.max_cell_exclusive[2].saturating_sub(self.min_cell[2]),
        ]
    }

    /// Total number of cells contained in `[min_cell, max_cell_exclusive)`.
    pub fn cell_count(&self) -> usize {
        let d = self.dimensions();
        if d[0] <= 0 || d[1] <= 0 || d[2] <= 0 {
            return 0;
        }
        (d[0] as usize)
            .saturating_mul(d[1] as usize)
            .saturating_mul(d[2] as usize)
    }
}

/// Split a signed world cell coordinate into `(tile_coord, local_cell)` using Euclidean division.
///
/// Examples for `tile_cells = 16`:
/// - `0` -> `(0, 0)`
/// - `-1` -> `(-1, 15)`
/// - `-16` -> `(-1, 0)`
/// - `-17` -> `(-2, 15)`
#[inline]
pub const fn split_cell_coord(cell: i32, tile_cells: i32) -> (i32, i32) {
    let size = if tile_cells > 0 { tile_cells } else { 1 };
    (cell.div_euclid(size), cell.rem_euclid(size))
}

/// Split 3D signed world cell coordinates into `(tile_coords, local_cells)`.
#[inline]
pub const fn cell_to_tile_coords(cell: [i32; 3], tile_cells: i32) -> ([i32; 3], [i32; 3]) {
    let (tx, lx) = split_cell_coord(cell[0], tile_cells);
    let (ty, ly) = split_cell_coord(cell[1], tile_cells);
    let (tz, lz) = split_cell_coord(cell[2], tile_cells);
    ([tx, ty, tz], [lx, ly, lz])
}

/// Convert a world-space position in meters to integer grid cell coordinates via `floor`.
pub fn world_pos_to_cell(pos_m: [f32; 3], cell_size_m: f32) -> [i32; 3] {
    if !cell_size_m.is_finite() || cell_size_m <= 0.0 {
        return [0, 0, 0];
    }
    let inv = 1.0_f64 / (cell_size_m as f64);
    let to_i32 = |v: f32| -> i32 {
        if !v.is_finite() {
            return 0;
        }
        let floored = ((v as f64) * inv).floor();
        floored.clamp((i32::MIN / 2) as f64, (i32::MAX / 2) as f64) as i32
    };
    [to_i32(pos_m[0]), to_i32(pos_m[1]), to_i32(pos_m[2])]
}

/// Convert a world-space position in meters to its unique owning `TileKey`.
pub fn world_pos_to_tile_key(
    pos_m: [f32; 3],
    cell_size_m: f32,
    tile_cells: i32,
    domain: u32,
    level: u8,
) -> TileKey {
    let cell = world_pos_to_cell(pos_m, cell_size_m);
    let ([tx, ty, tz], _) = cell_to_tile_coords(cell, tile_cells);
    TileKey::new(domain, level, tx, ty, tz)
}

/// Compute ghost halo padding in cells from the quadratic B-spline kernel half-width (2 cells)
/// plus `ceil(max_single_step_displacement_m / cell_size_m)` so particles never step outside
/// the ghost halo in a single substep.
pub fn compute_halo_cells(max_single_step_displacement_m: f32, cell_size_m: f32) -> i32 {
    if !max_single_step_displacement_m.is_finite()
        || max_single_step_displacement_m <= 0.0
        || !cell_size_m.is_finite()
        || cell_size_m <= 0.0
    {
        return QUADRATIC_BSPLINE_HALF_WIDTH_CELLS;
    }
    let disp_cells = ((max_single_step_displacement_m as f64) / (cell_size_m as f64))
        .ceil()
        .clamp(0.0, 1024.0) as i32;
    QUADRATIC_BSPLINE_HALF_WIDTH_CELLS.saturating_add(disp_cells)
}

/// Planned or resident 3D MPM fluid tile descriptor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TilePlan {
    pub key: TileKey,
    pub state: TileState,
    pub interior: TileBounds,
    pub halo: TileBounds,
    pub halo_cells: i32,
    pub capacity: u32,
    pub owner: u64,
    pub revision: u64,
}

impl TilePlan {
    /// Construct a new `TilePlan` with derived half-open interior and ghost halo bounds.
    pub fn new(
        key: TileKey,
        state: TileState,
        tile_cells: i32,
        halo_cells: i32,
        capacity: u32,
        owner: u64,
        revision: u64,
    ) -> Self {
        let interior = TileBounds::from_tile_key(key, tile_cells);
        let halo = interior.expand(halo_cells);
        Self {
            key,
            state,
            interior,
            halo,
            halo_cells: halo_cells.max(0),
            capacity,
            owner,
            revision,
        }
    }

    /// Transition this tile's lifecycle state if legal, updating its revision.
    pub fn try_transition(&mut self, next: TileState, revision: u64) -> Result<(), TileError> {
        self.state = self.state.try_transition(next)?;
        self.revision = revision;
        Ok(())
    }
}

/// Quality-tier budget controlling active 3D MPM tile pool size and particle caps.
/// Simulation conservation rules remain invariant regardless of tier or pool fullness.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileBudget {
    pub max_active_tiles: usize,
    pub max_particles_per_tile: u32,
    pub max_total_particles: u32,
    pub quality_tier: String,
}

impl TileBudget {
    /// Construct a preset budget for `"low"`, `"medium"`, `"high"`, or `"ultra"`
    /// targeting RTX 30-series desktop Forward+ scalability.
    pub fn for_quality_tier(tier: &str) -> Self {
        match tier.trim().to_ascii_lowercase().as_str() {
            "low" => Self {
                max_active_tiles: 8,
                max_particles_per_tile: 8_192,
                max_total_particles: 65_536,
                quality_tier: "low".to_string(),
            },
            "high" => Self {
                max_active_tiles: 32,
                max_particles_per_tile: 24_576,
                max_total_particles: 524_288,
                quality_tier: "high".to_string(),
            },
            "ultra" => Self {
                max_active_tiles: 64,
                max_particles_per_tile: 32_768,
                max_total_particles: 1_048_576,
                quality_tier: "ultra".to_string(),
            },
            _ => Self {
                max_active_tiles: 16,
                max_particles_per_tile: 16_384,
                max_total_particles: 262_144,
                quality_tier: "medium".to_string(),
            },
        }
    }
}

impl Default for TileBudget {
    fn default() -> Self {
        Self::for_quality_tier("medium")
    }
}

/// Active camera focus used to gate near-field 3D MPM vs. far-field SWE.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CameraFocus {
    pub position: [f32; 3],
    pub forward: [f32; 3],
    pub active_radius_m: f32,
}

/// Semantic kind of a local fluid activity zone.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ActivityKind {
    NearCamera,
    Container,
    Spell,
    WaterfallDrop,
    PlayerOverlap,
}

impl ActivityKind {
    /// Lower priority rank wins budget slots first when the pool approaches capacity.
    const fn priority_rank(self) -> u8 {
        match self {
            Self::Container => 0,
            Self::Spell => 1,
            Self::WaterfallDrop => 2,
            Self::PlayerOverlap => 3,
            Self::NearCamera => 4,
        }
    }

    /// Returns `true` if this zone represents an active fluid-bearing interaction
    /// (as opposed to a passive camera interest bubble in empty space).
    const fn activates_directly(self) -> bool {
        !matches!(self, Self::NearCamera)
    }
}

/// Active fluid interaction zone (container, spell, waterfall, player overlap, or camera bubble).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidActivityZone {
    pub kind: ActivityKind,
    pub position: [f32; 3],
    pub radius_m: f32,
    pub layer: i32,
    pub owner: u64,
    pub domain: u32,
}

/// Coarse water presence hint from SWE / world storage indicating positive mass in a tile.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterPresenceHint {
    pub tile_x: i32,
    pub tile_y: i32,
    pub tile_z: i32,
    pub domain: u32,
    pub mass_mg: i64,
}

/// Output of [`build_active_tiles`] summarizing resident plans, lifecycle transitions,
/// deferred allocations when the pool is full, and far-field SWE tiles.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileSelectionResult {
    pub plans: Vec<TilePlan>,
    pub active_keys: Vec<TileKey>,
    pub warming_keys: Vec<TileKey>,
    pub handing_off_keys: Vec<TileKey>,
    pub reclaiming_keys: Vec<TileKey>,
    pub deferred_keys: Vec<TileKey>,
    pub far_field_swe_keys: Vec<TileKey>,
    pub total_particle_capacity: u32,
    pub pool_full: bool,
}

#[derive(Debug, Clone)]
struct CandidateInfo {
    priority_rank: u8,
    distance_mm: u64,
    owners: BTreeSet<u64>,
}

fn sanitize_f32(v: f32, fallback: f32) -> f32 {
    if v.is_finite() { v } else { fallback }
}

fn dist_sq_point_to_aabb(point: [f32; 3], aabb_min: [f32; 3], aabb_max: [f32; 3]) -> f64 {
    let mut sum = 0.0_f64;
    for i in 0..3 {
        let p = sanitize_f32(point[i], 0.0) as f64;
        let lo = aabb_min[i] as f64;
        let hi = aabb_max[i] as f64;
        let d = if p < lo {
            lo - p
        } else if p > hi {
            p - hi
        } else {
            0.0
        };
        sum += d * d;
    }
    sum
}

fn dist_points(a: [f32; 3], b: [f32; 3]) -> f64 {
    let dx = (sanitize_f32(a[0], 0.0) as f64) - (sanitize_f32(b[0], 0.0) as f64);
    let dy = (sanitize_f32(a[1], 0.0) as f64) - (sanitize_f32(b[1], 0.0) as f64);
    let dz = (sanitize_f32(a[2], 0.0) as f64) - (sanitize_f32(b[2], 0.0) as f64);
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn tile_aabb_m(key: TileKey, tile_span_m: f32) -> ([f32; 3], [f32; 3]) {
    let min_x = (key.x as f32) * tile_span_m;
    let min_y = (key.y as f32) * tile_span_m;
    let min_z = (key.z as f32) * tile_span_m;
    (
        [min_x, min_y, min_z],
        [min_x + tile_span_m, min_y + tile_span_m, min_z + tile_span_m],
    )
}

fn choose_unique_owner(existing_owner: Option<u64>, candidates: &BTreeSet<u64>) -> u64 {
    if let Some(prev) = existing_owner {
        if prev != 0 && candidates.contains(&prev) {
            return prev;
        }
    }
    for &owner in candidates {
        if owner != 0 {
            return owner;
        }
    }
    existing_owner.unwrap_or(0)
}

/// Select and advance active 3D MPM tiles around `camera`, `zones`, and `water_hints`
/// within `budget`.
///
/// Guarantees:
/// - Empty space / zero water returns 0 active tiles.
/// - Far-field water outside camera/actor range remains SWE (`far_field_swe_keys`).
/// - When the pool is full, existing active/warming domains are preserved intact and
///   new candidates are reported in `deferred_keys` rather than overwriting active tiles.
/// - Overlapping zones (e.g. dual players) deduplicate to a single `TilePlan` with
///   deterministic unique ownership.
/// - Legal lifecycle transitions are strictly enforced (`Idle -> Warming -> Active ->
///   HandingOff -> Reclaiming -> Idle`, plus `Warming -> Reclaiming`).
#[allow(clippy::too_many_arguments)]
pub fn build_active_tiles(
    camera: &CameraFocus,
    zones: &[FluidActivityZone],
    water_hints: &[WaterPresenceHint],
    budget: &TileBudget,
    cell_size_m: f32,
    tile_cells: i32,
    max_step_disp_m: f32,
    prev_plans: &[TilePlan],
    revision: u64,
) -> TileSelectionResult {
    let cell_size = if cell_size_m.is_finite() && cell_size_m > 0.0 {
        cell_size_m
    } else {
        0.125
    };
    let t_cells = tile_cells.max(1);
    let tile_span_m = cell_size * (t_cells as f32);
    let halo_cells = compute_halo_cells(max_step_disp_m, cell_size);
    let cam_radius = if camera.active_radius_m.is_finite() && camera.active_radius_m > 0.0 {
        camera.active_radius_m as f64
    } else {
        0.0
    };
    let cam_radius_sq = cam_radius * cam_radius;

    let mut desired: BTreeMap<TileKey, CandidateInfo> = BTreeMap::new();
    let mut far_field_set: BTreeSet<TileKey> = BTreeSet::new();

    // 1. Evaluate water presence hints (only positive mass can activate tiles).
    for hint in water_hints {
        if hint.mass_mg <= 0 {
            continue;
        }
        let key = TileKey::new(hint.domain, 0, hint.tile_x, hint.tile_y, hint.tile_z);
        let (aabb_min, aabb_max) = tile_aabb_m(key, tile_span_m);
        let d_cam_sq = dist_sq_point_to_aabb(camera.position, aabb_min, aabb_max);
        let near_camera = d_cam_sq <= cam_radius_sq;

        let mut matched_zone_owner: Option<u64> = None;
        let mut best_rank: u8 = ActivityKind::NearCamera.priority_rank();
        let mut matched_any_zone = false;

        for zone in zones {
            if zone.domain != hint.domain {
                continue;
            }
            let r = sanitize_f32(zone.radius_m, 0.0).max(0.0) as f64;
            if r <= 0.0 {
                continue;
            }
            let d_zone_sq = dist_sq_point_to_aabb(zone.position, aabb_min, aabb_max);
            if d_zone_sq <= r * r {
                // Only count a zone as near-field if the zone itself is within camera range.
                let zone_cam_dist = dist_points(zone.position, camera.position);
                if zone_cam_dist <= cam_radius + r {
                    matched_any_zone = true;
                    best_rank = best_rank.min(zone.kind.priority_rank());
                    if zone.owner != 0 {
                        matched_zone_owner = Some(match matched_zone_owner {
                            Some(cur) => cur.min(zone.owner),
                            None => zone.owner,
                        });
                    }
                }
            }
        }

        if near_camera || matched_any_zone {
            let dist_mm = (d_cam_sq.sqrt() * 1000.0).clamp(0.0, (u64::MAX / 2) as f64) as u64;
            let entry = desired.entry(key).or_insert_with(|| CandidateInfo {
                priority_rank: best_rank,
                distance_mm: dist_mm,
                owners: BTreeSet::new(),
            });
            entry.priority_rank = entry.priority_rank.min(best_rank);
            entry.distance_mm = entry.distance_mm.min(dist_mm);
            if let Some(owner) = matched_zone_owner {
                entry.owners.insert(owner);
            }
        } else {
            far_field_set.insert(key);
        }
    }

    // 2. Evaluate direct fluid activity zones (Container, Spell, WaterfallDrop, PlayerOverlap).
    // Passive NearCamera zones never create tiles in empty space.
    for zone in zones {
        if !zone.kind.activates_directly() {
            continue;
        }
        let r = sanitize_f32(zone.radius_m, 0.0).max(0.0);
        if r <= 0.0 {
            continue;
        }
        let zone_cam_dist = dist_points(zone.position, camera.position);
        if zone_cam_dist > cam_radius + (r as f64) {
            // Far-field zone stays SWE; do not activate 3D MPM tiles.
            let center_key = world_pos_to_tile_key(
                zone.position,
                cell_size,
                t_cells,
                zone.domain,
                0,
            );
            far_field_set.insert(center_key);
            continue;
        }

        let min_p = [
            sanitize_f32(zone.position[0], 0.0) - r,
            sanitize_f32(zone.position[1], 0.0) - r,
            sanitize_f32(zone.position[2], 0.0) - r,
        ];
        let max_p = [
            sanitize_f32(zone.position[0], 0.0) + r,
            sanitize_f32(zone.position[1], 0.0) + r,
            sanitize_f32(zone.position[2], 0.0) + r,
        ];
        let min_key = world_pos_to_tile_key(min_p, cell_size, t_cells, zone.domain, 0);
        let max_key = world_pos_to_tile_key(max_p, cell_size, t_cells, zone.domain, 0);

        let x_hi = max_key.x.min(min_key.x.saturating_add(MAX_ZONE_TILE_SPAN));
        let y_hi = max_key.y.min(min_key.y.saturating_add(MAX_ZONE_TILE_SPAN));
        let z_hi = max_key.z.min(min_key.z.saturating_add(MAX_ZONE_TILE_SPAN));
        let r_sq = (r as f64) * (r as f64);

        for ty in min_key.y..=y_hi {
            for tz in min_key.z..=z_hi {
                for tx in min_key.x..=x_hi {
                    let key = TileKey::new(zone.domain, 0, tx, ty, tz);
                    let (aabb_min, aabb_max) = tile_aabb_m(key, tile_span_m);
                    if dist_sq_point_to_aabb(zone.position, aabb_min, aabb_max) > r_sq {
                        continue;
                    }
                    far_field_set.remove(&key);
                    let d_cam = dist_sq_point_to_aabb(camera.position, aabb_min, aabb_max).sqrt();
                    let dist_mm = (d_cam * 1000.0).clamp(0.0, (u64::MAX / 2) as f64) as u64;
                    let entry = desired.entry(key).or_insert_with(|| CandidateInfo {
                        priority_rank: zone.kind.priority_rank(),
                        distance_mm: dist_mm,
                        owners: BTreeSet::new(),
                    });
                    entry.priority_rank = entry.priority_rank.min(zone.kind.priority_rank());
                    entry.distance_mm = entry.distance_mm.min(dist_mm);
                    if zone.owner != 0 {
                        entry.owners.insert(zone.owner);
                    }
                }
            }
        }
    }

    // 3. Reconcile existing resident plans first (preserving active domains cleanly).
    let mut prev_map: BTreeMap<TileKey, &TilePlan> = BTreeMap::new();
    for plan in prev_plans {
        if plan.state.is_resident() {
            prev_map.insert(plan.key, plan);
        }
    }

    let mut next_plans: BTreeMap<TileKey, TilePlan> = BTreeMap::new();
    let mut deferred_keys: Vec<TileKey> = Vec::new();
    let mut active_or_warming_slots: usize = 0;
    let mut allocated_particles: u32 = 0;

    for (&key, prev) in &prev_map {
        let still_desired = desired.get(&key);
        let next_state = match (prev.state, still_desired.is_some()) {
            (TileState::Warming, true) => TileState::Active,
            (TileState::Active, true) => TileState::Active,
            (TileState::Warming, false) => TileState::Reclaiming,
            (TileState::Active, false) => TileState::HandingOff,
            (TileState::HandingOff, _) => TileState::Reclaiming,
            (TileState::Reclaiming, _) => TileState::Idle,
            (TileState::Idle, _) => TileState::Idle,
        };

        if next_state == TileState::Idle {
            // Reclaim finished; if desired again, allow re-warming in step 4.
            continue;
        }

        let owner = match still_desired {
            Some(cand) => choose_unique_owner(Some(prev.owner), &cand.owners),
            None => prev.owner,
        };
        let cap = prev.capacity.min(budget.max_particles_per_tile);
        let plan = TilePlan::new(key, next_state, t_cells, halo_cells, cap, owner, revision);

        if matches!(next_state, TileState::Warming | TileState::Active) {
            active_or_warming_slots = active_or_warming_slots.saturating_add(1);
            allocated_particles = allocated_particles.saturating_add(cap);
        } else if still_desired.is_some() {
            // Tile is still finishing HandingOff -> Reclaiming before it can re-warm.
            deferred_keys.push(key);
        }

        next_plans.insert(key, plan);
    }

    // 4. Allocate remaining budget slots to new desired candidates in deterministic priority order.
    let mut new_candidates: Vec<(u8, u64, TileKey, &CandidateInfo)> = Vec::new();
    for (&key, info) in &desired {
        if !next_plans.contains_key(&key) {
            new_candidates.push((info.priority_rank, info.distance_mm, key, info));
        }
    }
    new_candidates.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(&b.1)).then_with(|| a.2.cmp(&b.2)));

    let mut pool_full = false;
    for (_, _, key, info) in new_candidates {
        let remaining_particles = budget.max_total_particles.saturating_sub(allocated_particles);
        let tile_cap = budget.max_particles_per_tile.min(remaining_particles);
        if active_or_warming_slots < budget.max_active_tiles && tile_cap > 0 {
            let owner = choose_unique_owner(None, &info.owners);
            let plan = TilePlan::new(
                key,
                TileState::Warming,
                t_cells,
                halo_cells,
                tile_cap,
                owner,
                revision,
            );
            active_or_warming_slots = active_or_warming_slots.saturating_add(1);
            allocated_particles = allocated_particles.saturating_add(tile_cap);
            next_plans.insert(key, plan);
        } else {
            pool_full = true;
            deferred_keys.push(key);
        }
    }

    deferred_keys.sort();
    deferred_keys.dedup();

    let mut plans = Vec::with_capacity(next_plans.len());
    let mut active_keys = Vec::new();
    let mut warming_keys = Vec::new();
    let mut handing_off_keys = Vec::new();
    let mut reclaiming_keys = Vec::new();
    let mut total_particle_capacity: u32 = 0;

    for (_, plan) in next_plans {
        match plan.state {
            TileState::Active => {
                active_keys.push(plan.key);
                total_particle_capacity = total_particle_capacity.saturating_add(plan.capacity);
            }
            TileState::Warming => {
                warming_keys.push(plan.key);
                total_particle_capacity = total_particle_capacity.saturating_add(plan.capacity);
            }
            TileState::HandingOff => handing_off_keys.push(plan.key),
            TileState::Reclaiming => reclaiming_keys.push(plan.key),
            TileState::Idle => {}
        }
        plans.push(plan);
    }

    let far_field_swe_keys: Vec<TileKey> = far_field_set.into_iter().collect();

    TileSelectionResult {
        plans,
        active_keys,
        warming_keys,
        handing_off_keys,
        reclaiming_keys,
        deferred_keys,
        far_field_swe_keys,
        total_particle_capacity,
        pool_full,
    }
}

/// Particle record tracked across repeated tile handoffs and seam migrations.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrackedParticle {
    pub id: u64,
    pub tile: TileKey,
    pub cell: [i32; 3],
    pub mass_mg: i64,
}

/// Audit summary produced by [`TileMigrationTracker::verify_invariants`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MigrationAudit {
    pub total_particles: usize,
    pub duplicate_id_count: usize,
    pub unindexed_count: usize,
    pub initial_total_mass_mg: i64,
    pub current_total_mass_mg: i64,
    pub mass_error_mg: i64,
    pub migration_count: u64,
    pub seam_crossings: u64,
    pub blocked_seam_attempts: u64,
}

impl MigrationAudit {
    /// Returns `true` when zero duplicates, zero lost mass, and zero invisible seam walls occurred.
    pub const fn is_clean(&self) -> bool {
        self.duplicate_id_count == 0
            && self.unindexed_count == 0
            && self.mass_error_mg == 0
            && self.blocked_seam_attempts == 0
    }
}

/// Verifies that repeated tile handoffs and seam migrations produce zero duplicate
/// particle IDs, zero lost mass, and zero invisible seam walls.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TileMigrationTracker {
    particles: BTreeMap<u64, TrackedParticle>,
    tile_index: BTreeMap<TileKey, BTreeSet<u64>>,
    initial_total_mass_mg: i64,
    migration_count: u64,
    seam_crossings: u64,
    blocked_seam_attempts: u64,
}

impl TileMigrationTracker {
    pub fn new() -> Self {
        Self::default()
    }

    /// Register a particle into `tile` at `cell`, verifying interior half-open containment.
    pub fn register_particle(
        &mut self,
        id: u64,
        tile: TileKey,
        cell: [i32; 3],
        mass_mg: i64,
        tile_cells: i32,
    ) -> Result<(), TileError> {
        if mass_mg < 0 {
            return Err(TileError::InvalidParticleMass(mass_mg));
        }
        if self.particles.contains_key(&id) {
            return Err(TileError::DuplicateParticleId(id));
        }
        let bounds = TileBounds::from_tile_key(tile, tile_cells);
        if !bounds.contains_cell(cell) {
            return Err(TileError::CellOutsideTileInterior { cell, tile });
        }
        self.particles.insert(
            id,
            TrackedParticle {
                id,
                tile,
                cell,
                mass_mg,
            },
        );
        self.tile_index.entry(tile).or_default().insert(id);
        self.initial_total_mass_mg = self.initial_total_mass_mg.saturating_add(mass_mg);
        Ok(())
    }

    /// Move particle `id` to `new_cell`, automatically migrating tile ownership across
    /// half-open tile seams without duplication or invisible walls.
    pub fn step_particle_to_cell(
        &mut self,
        id: u64,
        new_cell: [i32; 3],
        tile_cells: i32,
        active_tiles: &BTreeSet<TileKey>,
    ) -> Result<bool, TileError> {
        let (old_tile, domain, level) = match self.particles.get(&id) {
            Some(p) => (p.tile, p.tile.domain, p.tile.level),
            None => return Err(TileError::ParticleNotFound(id)),
        };

        let ([tx, ty, tz], _) = cell_to_tile_coords(new_cell, tile_cells);
        let to_tile = TileKey::new(domain, level, tx, ty, tz);

        if !active_tiles.contains(&to_tile) {
            self.blocked_seam_attempts = self.blocked_seam_attempts.saturating_add(1);
            return Err(TileError::TargetTileInactive(to_tile));
        }

        let bounds = TileBounds::from_tile_key(to_tile, tile_cells);
        if !bounds.contains_cell(new_cell) {
            return Err(TileError::CellOutsideTileInterior {
                cell: new_cell,
                tile: to_tile,
            });
        }

        let crossed_seam = old_tile != to_tile;
        if crossed_seam {
            if let Some(old_set) = self.tile_index.get_mut(&old_tile) {
                old_set.remove(&id);
                if old_set.is_empty() {
                    self.tile_index.remove(&old_tile);
                }
            }
            self.tile_index.entry(to_tile).or_default().insert(id);
            self.migration_count = self.migration_count.saturating_add(1);
            self.seam_crossings = self.seam_crossings.saturating_add(1);
        }

        if let Some(p) = self.particles.get_mut(&id) {
            p.tile = to_tile;
            p.cell = new_cell;
        }

        Ok(crossed_seam)
    }

    /// Hand off all particles currently owned by `from_tile` to `to_tile` (for example,
    /// during domain transfer or level change), preserving exact IDs and mass.
    pub fn handoff_tile_ownership(
        &mut self,
        from_tile: TileKey,
        to_tile: TileKey,
    ) -> usize {
        if from_tile == to_tile {
            return 0;
        }
        let ids: Vec<u64> = match self.tile_index.remove(&from_tile) {
            Some(set) => set.into_iter().collect(),
            None => return 0,
        };
        let count = ids.len();
        let dst_set = self.tile_index.entry(to_tile).or_default();
        for id in ids {
            dst_set.insert(id);
            if let Some(p) = self.particles.get_mut(&id) {
                p.tile = to_tile;
            }
            self.migration_count = self.migration_count.saturating_add(1);
        }
        count
    }

    /// Inspect a tracked particle by ID.
    pub fn get_particle(&self, id: u64) -> Option<&TrackedParticle> {
        self.particles.get(&id)
    }

    /// Return the particle count currently indexed in `tile`.
    pub fn tile_particle_count(&self, tile: TileKey) -> usize {
        self.tile_index.get(&tile).map_or(0, BTreeSet::len)
    }

    /// Audit all tracked particles for duplicates, missing index entries, mass drift,
    /// and blocked seam crossings.
    pub fn verify_invariants(&self) -> MigrationAudit {
        let mut seen: BTreeSet<u64> = BTreeSet::new();
        let mut duplicate_id_count: usize = 0;
        for ids in self.tile_index.values() {
            for &id in ids {
                if !seen.insert(id) {
                    duplicate_id_count = duplicate_id_count.saturating_add(1);
                }
            }
        }

        let mut unindexed_count: usize = 0;
        let mut current_total_mass_mg: i64 = 0;
        for (&id, p) in &self.particles {
            current_total_mass_mg = current_total_mass_mg.saturating_add(p.mass_mg);
            let indexed_in_owner = self
                .tile_index
                .get(&p.tile)
                .map_or(false, |set| set.contains(&id));
            if !indexed_in_owner {
                unindexed_count = unindexed_count.saturating_add(1);
            }
        }

        MigrationAudit {
            total_particles: self.particles.len(),
            duplicate_id_count,
            unindexed_count,
            initial_total_mass_mg: self.initial_total_mass_mg,
            current_total_mass_mg,
            mass_error_mg: current_total_mass_mg.saturating_sub(self.initial_total_mass_mg),
            migration_count: self.migration_count,
            seam_crossings: self.seam_crossings,
            blocked_seam_attempts: self.blocked_seam_attempts,
        }
    }
}
