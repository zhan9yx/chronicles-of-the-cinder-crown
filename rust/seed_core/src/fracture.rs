//! Deterministic fracture, rigid debris chunking, cosmetic rubble classification,
//! exact voxel/material conservation, and idempotent drop guard (Blueprint §3.3 `211A`).

use crate::structure::MaterialStrengthTable;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Rigid physics debris chunk spawned from a sufficiently large detached component.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DebrisChunk {
    pub chunk_id: u64,
    pub voxel_count: u32,
    pub mass_kg: f32,
    pub material_id: u16,
    pub center_of_mass: [f32; 3],
    pub bounds: ([i32; 3], [i32; 3]),
}

/// Small cosmetic rubble particle emitted from detached fragments below the rigid chunk threshold.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RubbleParticle {
    pub particle_id: u64,
    pub voxel_coord: [i32; 3],
    pub material_id: u16,
    pub mass_kg: f32,
    pub position_meters: [f32; 3],
}

/// Directly salvaged material drop recovered from carved/mined voxels.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SalvageDrop {
    pub material_id: u16,
    pub voxel_count: u32,
}

/// Deterministic configuration for fracture classification and chunk splitting.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FractureConfig {
    /// Minimum detached component voxel count to become a rigid `DebrisChunk`.
    /// Smaller detached components become cosmetic `RubbleParticle`s.
    pub min_debris_voxels: u32,
    /// Maximum voxel count per rigid `DebrisChunk` before deterministic AABB bisection.
    pub max_chunk_voxels: u32,
    /// Voxel edge length in meters used for mass and center-of-mass calculation.
    pub voxel_size_meters: f32,
    /// Whether directly carved/mined voxels are recorded as salvage drops (true) or rubble (false).
    pub salvage_mined_voxels: bool,
}

impl Default for FractureConfig {
    fn default() -> Self {
        Self {
            min_debris_voxels: 4,
            max_chunk_voxels: 256,
            voxel_size_meters: 0.125,
            salvage_mined_voxels: true,
        }
    }
}

/// Receipt returned when claiming drops from a `FractureOutcome` through `FractureDropGuard`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DropClaimReceipt {
    pub edit_revision: u64,
    pub duplicate_revision: bool,
    pub claimed_chunk_ids: Vec<u64>,
    pub skipped_duplicate_chunk_ids: Vec<u64>,
    pub claimed_salvage: Vec<SalvageDrop>,
    pub claimed_salvage_voxels: u32,
    pub claimed_debris_voxels: u32,
}

/// Idempotent drop ledger ensuring duplicate `chunk_id` or replayed `edit_revision`
/// never double-drops loot or material resources.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct FractureDropGuard {
    claimed_revisions: BTreeSet<u64>,
    claimed_chunks: BTreeSet<u64>,
}

impl FractureDropGuard {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn is_revision_claimed(&self, edit_revision: u64) -> bool {
        self.claimed_revisions.contains(&edit_revision)
    }

    pub fn is_chunk_claimed(&self, chunk_id: u64) -> bool {
        self.claimed_chunks.contains(&chunk_id)
    }

    /// Attempt to claim `edit_revision`. Returns `true` the first time, `false` on duplicate.
    pub fn claim_revision(&mut self, edit_revision: u64) -> bool {
        self.claimed_revisions.insert(edit_revision)
    }

    /// Attempt to claim `chunk_id`. Returns `true` the first time, `false` on duplicate.
    pub fn claim_chunk(&mut self, chunk_id: u64) -> bool {
        self.claimed_chunks.insert(chunk_id)
    }

    pub fn claimed_revision_count(&self) -> usize {
        self.claimed_revisions.len()
    }

    pub fn claimed_chunk_count(&self) -> usize {
        self.claimed_chunks.len()
    }

    /// Idempotently claim salvage and debris drops for `outcome`.
    /// Replaying the same `edit_revision` or any previously claimed `chunk_id`
    /// yields zero duplicate drops.
    pub fn claim_fracture_drops(&mut self, outcome: &FractureOutcome) -> DropClaimReceipt {
        if !self.claimed_revisions.insert(outcome.edit_revision) {
            let skipped: Vec<u64> = outcome.debris_chunks.iter().map(|c| c.chunk_id).collect();
            return DropClaimReceipt {
                edit_revision: outcome.edit_revision,
                duplicate_revision: true,
                claimed_chunk_ids: Vec::new(),
                skipped_duplicate_chunk_ids: skipped,
                claimed_salvage: Vec::new(),
                claimed_salvage_voxels: 0,
                claimed_debris_voxels: 0,
            };
        }

        let mut claimed_chunk_ids = Vec::new();
        let mut skipped_duplicate_chunk_ids = Vec::new();
        let mut claimed_debris_voxels: u32 = 0;

        for chunk in &outcome.debris_chunks {
            if self.claimed_chunks.insert(chunk.chunk_id) {
                claimed_chunk_ids.push(chunk.chunk_id);
                claimed_debris_voxels = claimed_debris_voxels.saturating_add(chunk.voxel_count);
            } else {
                skipped_duplicate_chunk_ids.push(chunk.chunk_id);
            }
        }

        let claimed_salvage = outcome.salvage_drops.clone();
        let claimed_salvage_voxels: u32 = claimed_salvage
            .iter()
            .fold(0u32, |acc, d| acc.saturating_add(d.voxel_count));

        DropClaimReceipt {
            edit_revision: outcome.edit_revision,
            duplicate_revision: false,
            claimed_chunk_ids,
            skipped_duplicate_chunk_ids,
            claimed_salvage,
            claimed_salvage_voxels,
            claimed_debris_voxels,
        }
    }
}

/// Complete deterministic outcome of fracture generation with exact voxel conservation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FractureOutcome {
    pub edit_revision: u64,
    pub debris_chunks: Vec<DebrisChunk>,
    pub rubble_particles: Vec<RubbleParticle>,
    pub salvage_drops: Vec<SalvageDrop>,
    pub removed_voxels: u32,
    pub debris_voxels: u32,
    pub rubble_voxels: u32,
    pub salvaged_voxels: u32,
    pub material_totals: BTreeMap<u16, u32>,
    pub duplicate_suppressed: bool,
}

impl FractureOutcome {
    /// Verify exact voxel and per-material conservation:
    /// `removed_voxels == debris_voxels + rubble_voxels + salvaged_voxels`
    /// and `sum(material_totals.values()) == removed_voxels`.
    pub fn is_conserved(&self) -> bool {
        let sum_buckets = self
            .debris_voxels
            .saturating_add(self.rubble_voxels)
            .saturating_add(self.salvaged_voxels);
        let sum_materials = self
            .material_totals
            .values()
            .fold(0u32, |acc, &v| acc.saturating_add(v));
        self.removed_voxels == sum_buckets && self.removed_voxels == sum_materials
    }
}

/// Deterministically classify mined voxels and detached structural components into
/// rigid `DebrisChunk`s, cosmetic `RubbleParticle`s, and `SalvageDrop`s with exact
/// voxel/material conservation and idempotent duplicate protection.
pub fn solve_fracture(
    edit_revision: u64,
    mined_voxels: &[([i32; 3], u16)],
    detached_components: &[Vec<([i32; 3], u16)>],
    strength_table: &MaterialStrengthTable,
    config: &FractureConfig,
    drop_guard: &mut FractureDropGuard,
) -> FractureOutcome {
    if !drop_guard.claim_revision(edit_revision) {
        return FractureOutcome {
            edit_revision,
            debris_chunks: Vec::new(),
            rubble_particles: Vec::new(),
            salvage_drops: Vec::new(),
            removed_voxels: 0,
            debris_voxels: 0,
            rubble_voxels: 0,
            salvaged_voxels: 0,
            material_totals: BTreeMap::new(),
            duplicate_suppressed: true,
        };
    }

    let vs = if config.voxel_size_meters.is_finite() && config.voxel_size_meters > 0.0 {
        config.voxel_size_meters
    } else {
        0.125
    };
    let min_debris = config.min_debris_voxels.max(1);
    let max_chunk = config.max_chunk_voxels.max(min_debris);

    let mut material_totals: BTreeMap<u16, u32> = BTreeMap::new();
    let mut salvage_by_mat: BTreeMap<u16, u32> = BTreeMap::new();
    let mut debris_chunks: Vec<DebrisChunk> = Vec::new();
    let mut rubble_particles: Vec<RubbleParticle> = Vec::new();

    let mut removed_voxels: u32 = 0;
    let mut debris_voxels: u32 = 0;
    let mut rubble_voxels: u32 = 0;
    let mut salvaged_voxels: u32 = 0;

    // 1. Process directly mined/carved voxels in deterministic sorted coordinate order.
    let mut sorted_mined: Vec<([i32; 3], u16)> = mined_voxels.to_vec();
    sorted_mined.sort_by_key(|&(coord, mat)| (coord, mat));

    for &(coord, mat_id) in &sorted_mined {
        removed_voxels = removed_voxels.saturating_add(1);
        *material_totals.entry(mat_id).or_insert(0) += 1;

        if config.salvage_mined_voxels {
            *salvage_by_mat.entry(mat_id).or_insert(0) += 1;
            salvaged_voxels = salvaged_voxels.saturating_add(1);
        } else {
            let mass_kg = strength_table.get(mat_id).voxel_mass_kg(vs);
            rubble_particles.push(RubbleParticle {
                particle_id: hash_particle_id(edit_revision, coord, mat_id),
                voxel_coord: coord,
                material_id: mat_id,
                mass_kg,
                position_meters: voxel_center_meters(coord, vs),
            });
            rubble_voxels = rubble_voxels.saturating_add(1);
        }
    }

    // 2. Sort detached components deterministically by their minimum voxel coordinate.
    let mut sorted_components: Vec<Vec<([i32; 3], u16)>> =
        Vec::with_capacity(detached_components.len());
    for comp in detached_components {
        if comp.is_empty() {
            continue;
        }
        let mut c = comp.clone();
        c.sort_by_key(|&(coord, mat)| (coord, mat));
        sorted_components.push(c);
    }
    sorted_components.sort_by_key(|c| c.first().map_or([i32::MAX; 3], |&(coord, _)| coord));

    // 3. Classify each detached component into rigid DebrisChunks or cosmetic RubbleParticles.
    for comp in sorted_components {
        let comp_len = comp.len() as u32;
        if comp_len < min_debris {
            for (coord, mat_id) in comp {
                removed_voxels = removed_voxels.saturating_add(1);
                *material_totals.entry(mat_id).or_insert(0) += 1;
                let mass_kg = strength_table.get(mat_id).voxel_mass_kg(vs);
                rubble_particles.push(RubbleParticle {
                    particle_id: hash_particle_id(edit_revision, coord, mat_id),
                    voxel_coord: coord,
                    material_id: mat_id,
                    mass_kg,
                    position_meters: voxel_center_meters(coord, vs),
                });
                rubble_voxels = rubble_voxels.saturating_add(1);
            }
            continue;
        }

        let sub_chunks = split_component_deterministically(comp, max_chunk as usize);
        for sub in sub_chunks {
            if (sub.len() as u32) < min_debris {
                for (coord, mat_id) in sub {
                    removed_voxels = removed_voxels.saturating_add(1);
                    *material_totals.entry(mat_id).or_insert(0) += 1;
                    let mass_kg = strength_table.get(mat_id).voxel_mass_kg(vs);
                    rubble_particles.push(RubbleParticle {
                        particle_id: hash_particle_id(edit_revision, coord, mat_id),
                        voxel_coord: coord,
                        material_id: mat_id,
                        mass_kg,
                        position_meters: voxel_center_meters(coord, vs),
                    });
                    rubble_voxels = rubble_voxels.saturating_add(1);
                }
                continue;
            }

            let chunk = build_debris_chunk(edit_revision, &sub, strength_table, vs);
            if !drop_guard.claim_chunk(chunk.chunk_id) {
                continue;
            }
            for &(_, mat_id) in &sub {
                removed_voxels = removed_voxels.saturating_add(1);
                *material_totals.entry(mat_id).or_insert(0) += 1;
            }
            debris_voxels = debris_voxels.saturating_add(chunk.voxel_count);
            debris_chunks.push(chunk);
        }
    }

    debris_chunks.sort_by_key(|c| (c.bounds.0, c.chunk_id));
    rubble_particles.sort_by_key(|p| (p.voxel_coord, p.particle_id));

    let salvage_drops: Vec<SalvageDrop> = salvage_by_mat
        .into_iter()
        .map(|(material_id, voxel_count)| SalvageDrop {
            material_id,
            voxel_count,
        })
        .collect();

    FractureOutcome {
        edit_revision,
        debris_chunks,
        rubble_particles,
        salvage_drops,
        removed_voxels,
        debris_voxels,
        rubble_voxels,
        salvaged_voxels,
        material_totals,
        duplicate_suppressed: false,
    }
}

/// Preview fracture classification without mutating a persistent `FractureDropGuard`
/// (used during staged edit planning so cancelling an edit does not consume revision IDs).
pub fn preview_fracture(
    edit_revision: u64,
    mined_voxels: &[([i32; 3], u16)],
    detached_components: &[Vec<([i32; 3], u16)>],
    strength_table: &MaterialStrengthTable,
    config: &FractureConfig,
    existing_guard: &FractureDropGuard,
) -> FractureOutcome {
    let mut temp_guard = existing_guard.clone();
    solve_fracture(
        edit_revision,
        mined_voxels,
        detached_components,
        strength_table,
        config,
        &mut temp_guard,
    )
}

fn split_component_deterministically(
    voxels: Vec<([i32; 3], u16)>,
    max_chunk_voxels: usize,
) -> Vec<Vec<([i32; 3], u16)>> {
    if voxels.len() <= max_chunk_voxels || voxels.len() <= 1 {
        return vec![voxels];
    }

    let (min_v, max_v) = compute_bounds(&voxels);
    let span_x = max_v[0].saturating_sub(min_v[0]);
    let span_y = max_v[1].saturating_sub(min_v[1]);
    let span_z = max_v[2].saturating_sub(min_v[2]);

    let axis = if span_x >= span_y && span_x >= span_z {
        0
    } else if span_y >= span_z {
        1
    } else {
        2
    };

    let mut ordered = voxels;
    ordered.sort_by_key(|&(coord, mat)| (coord[axis], coord, mat));
    let mid = ordered.len() / 2;
    let right = ordered.split_off(mid);
    let left = ordered;

    let mut out = split_component_deterministically(left, max_chunk_voxels);
    out.extend(split_component_deterministically(right, max_chunk_voxels));
    out
}

fn build_debris_chunk(
    edit_revision: u64,
    voxels: &[([i32; 3], u16)],
    strength_table: &MaterialStrengthTable,
    voxel_size_meters: f32,
) -> DebrisChunk {
    let bounds = compute_bounds(voxels);
    let mut mat_counts: BTreeMap<u16, u32> = BTreeMap::new();
    let mut total_mass_kg = 0.0_f64;
    let mut weighted_pos = [0.0_f64; 3];

    for &(coord, mat_id) in voxels {
        *mat_counts.entry(mat_id).or_insert(0) += 1;
        let m = strength_table.get(mat_id).voxel_mass_kg(voxel_size_meters) as f64;
        let pos = voxel_center_meters(coord, voxel_size_meters);
        total_mass_kg += m;
        weighted_pos[0] += (pos[0] as f64) * m;
        weighted_pos[1] += (pos[1] as f64) * m;
        weighted_pos[2] += (pos[2] as f64) * m;
    }

    let center_of_mass = if total_mass_kg > 0.0 {
        [
            (weighted_pos[0] / total_mass_kg) as f32,
            (weighted_pos[1] / total_mass_kg) as f32,
            (weighted_pos[2] / total_mass_kg) as f32,
        ]
    } else {
        [0.0, 0.0, 0.0]
    };

    // Dominant material (highest voxel count, tie-broken deterministically by lowest material_id).
    let mut dominant_mat: u16 = 1;
    let mut dominant_count: u32 = 0;
    for (mat_id, count) in mat_counts {
        if count > dominant_count || (count == dominant_count && mat_id < dominant_mat) {
            dominant_mat = mat_id;
            dominant_count = count;
        }
    }

    let chunk_id = hash_chunk_id(edit_revision, bounds, voxels);

    DebrisChunk {
        chunk_id,
        voxel_count: voxels.len() as u32,
        mass_kg: total_mass_kg as f32,
        material_id: dominant_mat,
        center_of_mass,
        bounds,
    }
}

fn compute_bounds(voxels: &[([i32; 3], u16)]) -> ([i32; 3], [i32; 3]) {
    let mut min_v = [i32::MAX; 3];
    let mut max_v = [i32::MIN; 3];
    for &(coord, _) in voxels {
        for axis in 0..3 {
            min_v[axis] = min_v[axis].min(coord[axis]);
            max_v[axis] = max_v[axis].max(coord[axis]);
        }
    }
    if voxels.is_empty() {
        ([0, 0, 0], [0, 0, 0])
    } else {
        (min_v, max_v)
    }
}

fn voxel_center_meters(coord: [i32; 3], vs: f32) -> [f32; 3] {
    [
        (coord[0] as f32 + 0.5) * vs,
        (coord[1] as f32 + 0.5) * vs,
        (coord[2] as f32 + 0.5) * vs,
    ]
}

fn fnv1a_update(mut state: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        state ^= u64::from(b);
        state = state.wrapping_mul(0x0000_0100_0000_01b3);
    }
    state
}

fn hash_chunk_id(
    edit_revision: u64,
    bounds: ([i32; 3], [i32; 3]),
    voxels: &[([i32; 3], u16)],
) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    h = fnv1a_update(h, b"debris_chunk_v1");
    h = fnv1a_update(h, &edit_revision.to_le_bytes());
    for v in bounds.0 {
        h = fnv1a_update(h, &v.to_le_bytes());
    }
    for v in bounds.1 {
        h = fnv1a_update(h, &v.to_le_bytes());
    }
    for &(coord, mat_id) in voxels {
        for v in coord {
            h = fnv1a_update(h, &v.to_le_bytes());
        }
        h = fnv1a_update(h, &mat_id.to_le_bytes());
    }
    h
}

fn hash_particle_id(edit_revision: u64, coord: [i32; 3], mat_id: u16) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    h = fnv1a_update(h, b"rubble_v1");
    h = fnv1a_update(h, &edit_revision.to_le_bytes());
    for v in coord {
        h = fnv1a_update(h, &v.to_le_bytes());
    }
    h = fnv1a_update(h, &mat_id.to_le_bytes());
    h
}

/// A connected rigid-body input with the exact geometric/material payload for
/// collision shape construction and deterministic falling debris spawning.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FractureCluster {
    /// Hex keeps the identifier exact through clients with double-valued JSON numbers.
    pub id: String,
    pub revision: u64,
    pub reason: crate::structure::CollapseReason,
    pub voxels: Vec<([i32; 3], u16)>,
    pub bounds: crate::structure::VoxelBounds,
    pub mass_kg: f32,
    pub center_of_mass: [f32; 3],
}

/// Partition each failed component into connected bounded pieces. Sorting the
/// cells before hashing decouples stable IDs from BFS discovery order.
pub(crate) fn fracture_clusters(
    revision: u64,
    components: &[crate::structure::UnsupportedComponent],
    strengths: &MaterialStrengthTable,
    config: &FractureConfig,
) -> Vec<FractureCluster> {
    use crate::structure::{VoxelBounds, adjacent_voxels};
    use std::collections::VecDeque;

    let mut clusters = Vec::new();
    for component in components {
        let mut remaining: BTreeMap<_, _> = component.voxels.iter().copied().collect();
        while let Some((&start, _)) = remaining.first_key_value() {
            let mut queue = VecDeque::from([start]);
            let mut cells = Vec::new();
            while let Some(coord) = queue.pop_front() {
                if let Some(material) = remaining.remove(&coord) {
                    cells.push((coord, material));
                    if cells.len() >= config.max_chunk_voxels.max(1) as usize {
                        break;
                    }
                    queue
                        .extend(adjacent_voxels(coord).filter(|next| remaining.contains_key(next)));
                }
            }
            cells.sort_unstable();
            let chunk = build_debris_chunk(revision, &cells, strengths, config.voxel_size_meters);
            clusters.push(FractureCluster {
                id: format!("{:016x}", chunk.chunk_id),
                revision,
                reason: component.reason,
                bounds: VoxelBounds {
                    min: chunk.bounds.0,
                    max: chunk.bounds.1,
                },
                mass_kg: chunk.mass_kg,
                center_of_mass: chunk.center_of_mass,
                voxels: cells,
            });
        }
    }
    clusters
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DamageKind {
    Impact,
    Explosive,
    Fire,
    Axe,
}

impl DamageKind {
    /// Mechanical intensity is a quantized load in kPa. Fire intensity is
    /// accumulated exposure after ignition, with 1000 units a baseline burn dose.
    pub(crate) fn damage_permille(
        self,
        intensity: u32,
        strength: crate::structure::MaterialStrength,
        material: &crate::material::MaterialSpec,
    ) -> u16 {
        let intensity = u64::from(intensity);
        let resistance = match self {
            Self::Impact => strength.compressive_strength_kpa,
            Self::Explosive => strength.tensile_strength_kpa,
            Self::Axe if matches!(material.key.as_str(), "timber" | "endgrain") => {
                strength.shear_strength_kpa * 0.25
            }
            Self::Axe => strength.shear_strength_kpa,
            Self::Fire => {
                let flammability = (material.flammability_01 * 1000.0).round() as u64;
                return (intensity * flammability / 1000).min(1000) as u16;
            }
        };
        (intensity * 1000 / resistance.round().max(1.0) as u64).min(1000) as u16
    }
}
