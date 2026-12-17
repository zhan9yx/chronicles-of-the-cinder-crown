//! Sparse 16x16x16 brick voxel world with 3D greedy box collider generation,
//! watertight cavity BFS flood-fill, and 3D occupancy/SDF grid export.

use crate::cvox::CvoxModel;
use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};

pub const BRICK_SIZE: usize = 16;
pub const BRICK_VOLUME: usize = BRICK_SIZE * BRICK_SIZE * BRICK_SIZE;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct VoxelCell {
    pub palette_index: u32,
    pub semantic_material_id: u16,
    pub solid: bool,
}

impl VoxelCell {
    pub const fn empty() -> Self {
        Self {
            palette_index: 0,
            semantic_material_id: 0,
            solid: false,
        }
    }

    pub const fn solid(palette_index: u32, semantic_material_id: u16) -> Self {
        Self {
            palette_index,
            semantic_material_id,
            solid: true,
        }
    }
}

#[derive(Debug, Clone)]
pub struct VoxelBrick {
    cells: Box<[VoxelCell]>,
    solid_count: u16,
}

impl VoxelBrick {
    pub fn new() -> Self {
        Self {
            cells: vec![VoxelCell::empty(); BRICK_VOLUME].into_boxed_slice(),
            solid_count: 0,
        }
    }

    #[inline]
    pub fn local_index(lx: usize, ly: usize, lz: usize) -> usize {
        ly * (BRICK_SIZE * BRICK_SIZE) + lz * BRICK_SIZE + lx
    }

    pub fn get(&self, lx: usize, ly: usize, lz: usize) -> Option<VoxelCell> {
        if lx >= BRICK_SIZE || ly >= BRICK_SIZE || lz >= BRICK_SIZE {
            return None;
        }
        self.cells.get(Self::local_index(lx, ly, lz)).copied()
    }

    pub fn set(&mut self, lx: usize, ly: usize, lz: usize, cell: VoxelCell) {
        if lx >= BRICK_SIZE || ly >= BRICK_SIZE || lz >= BRICK_SIZE {
            return;
        }
        let idx = Self::local_index(lx, ly, lz);
        if let Some(slot) = self.cells.get_mut(idx) {
            if slot.solid && !cell.solid {
                self.solid_count = self.solid_count.saturating_sub(1);
            } else if !slot.solid && cell.solid {
                self.solid_count = self.solid_count.saturating_add(1);
            }
            *slot = cell;
        }
    }

    pub fn solid_count(&self) -> u16 {
        self.solid_count
    }

    pub fn is_empty(&self) -> bool {
        self.solid_count == 0
    }
}

impl Default for VoxelBrick {
    fn default() -> Self {
        Self::new()
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ColliderBox {
    pub min_voxel: [i32; 3],
    pub max_voxel_exclusive: [i32; 3],
    pub center_meters: [f32; 3],
    pub size_meters: [f32; 3],
}

#[derive(Debug, Clone, PartialEq)]
pub struct WatertightReport {
    pub is_watertight: bool,
    pub reached_rim: bool,
    pub leak_point: Option<[i32; 3]>,
    pub cavity_voxel_count: usize,
    pub cavity_volume_liters: f64,
    pub volume_by_layer_liters: Vec<(i32, f64)>,
}

#[derive(Debug, Clone)]
pub struct VoxelField {
    bricks: HashMap<(i32, i32, i32), VoxelBrick>,
    voxel_size_meters: f32,
}

impl VoxelField {
    pub fn new(voxel_size_meters: f32) -> Self {
        let clamped = if voxel_size_meters.is_finite() && voxel_size_meters > 0.0 {
            voxel_size_meters
        } else {
            0.125
        };
        Self {
            bricks: HashMap::new(),
            voxel_size_meters: clamped,
        }
    }

    /// Build a sparse `VoxelField` from a decoded `.cvox` model.
    ///
    /// Voxels whose palette entry has `semantic_material_id == air_semantic_id`
    /// (typically `0`) are treated as empty air.
    pub fn from_cvox(model: &CvoxModel, air_semantic_id: u16) -> Self {
        let mut field = Self::new(model.voxel_size_meters);
        let dx = model.dim_x as usize;
        let dz = model.dim_z as usize;
        let xz = dx.saturating_mul(dz);

        for (idx, &palette_idx) in model.voxels.iter().enumerate() {
            let entry = match model.palette_entry_for_index(palette_idx) {
                Some(e) => e,
                None => continue,
            };
            if entry.semantic_material_id == air_semantic_id {
                continue;
            }
            if xz == 0 || dx == 0 {
                continue;
            }
            let y = (idx / xz) as i32;
            let rem = idx % xz;
            let z = (rem / dx) as i32;
            let x = (rem % dx) as i32;
            field.set_voxel(x, y, z, VoxelCell::solid(palette_idx, entry.semantic_material_id));
        }

        field
    }

    pub fn voxel_size_meters(&self) -> f32 {
        self.voxel_size_meters
    }

    pub fn brick_count(&self) -> usize {
        self.bricks.len()
    }

    pub fn bricks(&self) -> &HashMap<(i32, i32, i32), VoxelBrick> {
        &self.bricks
    }

    pub fn solid_voxel_count(&self) -> usize {
        self.bricks.values().map(|b| b.solid_count() as usize).sum()
    }

    #[inline]
    fn split_coord(coord: i32) -> (i32, usize) {
        let size = BRICK_SIZE as i32;
        (coord.div_euclid(size), coord.rem_euclid(size) as usize)
    }

    pub fn set_voxel(&mut self, x: i32, y: i32, z: i32, cell: VoxelCell) {
        let (bx, lx) = Self::split_coord(x);
        let (by, ly) = Self::split_coord(y);
        let (bz, lz) = Self::split_coord(z);
        let key = (bx, by, bz);

        if !cell.solid {
            let should_remove = if let Some(brick) = self.bricks.get_mut(&key) {
                brick.set(lx, ly, lz, cell);
                brick.is_empty()
            } else {
                false
            };
            if should_remove {
                self.bricks.remove(&key);
            }
            return;
        }

        let brick = self.bricks.entry(key).or_insert_with(VoxelBrick::new);
        brick.set(lx, ly, lz, cell);
    }

    pub fn get_voxel(&self, x: i32, y: i32, z: i32) -> Option<VoxelCell> {
        let (bx, lx) = Self::split_coord(x);
        let (by, ly) = Self::split_coord(y);
        let (bz, lz) = Self::split_coord(z);
        self.bricks.get(&(bx, by, bz))?.get(lx, ly, lz)
    }

    pub fn is_solid(&self, x: i32, y: i32, z: i32) -> bool {
        self.get_voxel(x, y, z).map_or(false, |cell| cell.solid)
    }

    /// Compute the inclusive voxel bounding box of all solid voxels.
    pub fn solid_bounds(&self) -> Option<([i32; 3], [i32; 3])> {
        let mut min_v = [i32::MAX; 3];
        let mut max_v = [i32::MIN; 3];
        let mut found = false;

        for (&(bx, by, bz), brick) in &self.bricks {
            if brick.is_empty() {
                continue;
            }
            let ox = bx * (BRICK_SIZE as i32);
            let oy = by * (BRICK_SIZE as i32);
            let oz = bz * (BRICK_SIZE as i32);
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    for lx in 0..BRICK_SIZE {
                        if brick.get(lx, ly, lz).map_or(false, |c| c.solid) {
                            let wx = ox + lx as i32;
                            let wy = oy + ly as i32;
                            let wz = oz + lz as i32;
                            min_v[0] = min_v[0].min(wx);
                            min_v[1] = min_v[1].min(wy);
                            min_v[2] = min_v[2].min(wz);
                            max_v[0] = max_v[0].max(wx);
                            max_v[1] = max_v[1].max(wy);
                            max_v[2] = max_v[2].max(wz);
                            found = true;
                        }
                    }
                }
            }
        }

        if found { Some((min_v, max_v)) } else { None }
    }

    /// 3D greedy box-merging collider generator for Jolt `BoxShape3D` physics bodies.
    pub fn build_greedy_colliders(&self) -> Vec<ColliderBox> {
        let mut coords: Vec<(i32, i32, i32)> = Vec::with_capacity(self.solid_voxel_count());
        let mut remaining: HashSet<(i32, i32, i32)> = HashSet::with_capacity(self.solid_voxel_count());

        for (&(bx, by, bz), brick) in &self.bricks {
            if brick.is_empty() {
                continue;
            }
            let ox = bx * (BRICK_SIZE as i32);
            let oy = by * (BRICK_SIZE as i32);
            let oz = bz * (BRICK_SIZE as i32);
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    for lx in 0..BRICK_SIZE {
                        if brick.get(lx, ly, lz).map_or(false, |c| c.solid) {
                            let pos = (ox + lx as i32, oy + ly as i32, oz + lz as i32);
                            coords.push(pos);
                            remaining.insert(pos);
                        }
                    }
                }
            }
        }

        // Deterministic traversal order: Y, then Z, then X.
        coords.sort_unstable_by_key(|&(x, y, z)| (y, z, x));

        let mut boxes = Vec::new();
        let vs = self.voxel_size_meters;

        for (x, y, z) in coords {
            if !remaining.contains(&(x, y, z)) {
                continue;
            }

            let mut max_x = x + 1;
            while remaining.contains(&(max_x, y, z)) {
                max_x += 1;
            }

            let mut max_z = z + 1;
            'extend_z: loop {
                for xi in x..max_x {
                    if !remaining.contains(&(xi, y, max_z)) {
                        break 'extend_z;
                    }
                }
                max_z += 1;
            }

            let mut max_y = y + 1;
            'extend_y: loop {
                for zi in z..max_z {
                    for xi in x..max_x {
                        if !remaining.contains(&(xi, max_y, zi)) {
                            break 'extend_y;
                        }
                    }
                }
                max_y += 1;
            }

            for yi in y..max_y {
                for zi in z..max_z {
                    for xi in x..max_x {
                        remaining.remove(&(xi, yi, zi));
                    }
                }
            }

            let size_meters = [
                (max_x - x) as f32 * vs,
                (max_y - y) as f32 * vs,
                (max_z - z) as f32 * vs,
            ];
            let center_meters = [
                (x as f32 + (max_x - x) as f32 * 0.5) * vs,
                (y as f32 + (max_y - y) as f32 * 0.5) * vs,
                (z as f32 + (max_z - z) as f32 * 0.5) * vs,
            ];

            boxes.push(ColliderBox {
                min_voxel: [x, y, z],
                max_voxel_exclusive: [max_x, max_y, max_z],
                center_meters,
                size_meters,
            });
        }

        boxes
    }

    /// 3D BFS flood-fill watertightness check starting from an interior `seed` voxel
    /// up to `rim_y` (inclusive). Any path that escapes outside the solid bounding
    /// box below or at `rim_y` reports a leak.
    pub fn check_watertight(&self, seed: [i32; 3], rim_y: i32) -> WatertightReport {
        let Some((min_b, max_b)) = self.solid_bounds() else {
            return WatertightReport {
                is_watertight: false,
                reached_rim: false,
                leak_point: Some(seed),
                cavity_voxel_count: 0,
                cavity_volume_liters: 0.0,
                volume_by_layer_liters: Vec::new(),
            };
        };

        if self.is_solid(seed[0], seed[1], seed[2]) || seed[1] > rim_y {
            return WatertightReport {
                is_watertight: false,
                reached_rim: false,
                leak_point: None,
                cavity_voxel_count: 0,
                cavity_volume_liters: 0.0,
                volume_by_layer_liters: Vec::new(),
            };
        }

        let mut visited: HashSet<[i32; 3]> = HashSet::new();
        let mut queue: VecDeque<[i32; 3]> = VecDeque::new();
        let mut layer_counts: BTreeMap<i32, usize> = BTreeMap::new();
        let mut reached_rim = false;

        visited.insert(seed);
        queue.push_back(seed);

        const OFFSETS: [[i32; 3]; 6] = [
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1],
        ];

        while let Some(cur) = queue.pop_front() {
            if cur[0] < min_b[0]
                || cur[0] > max_b[0]
                || cur[2] < min_b[2]
                || cur[2] > max_b[2]
                || cur[1] < min_b[1]
            {
                return WatertightReport {
                    is_watertight: false,
                    reached_rim,
                    leak_point: Some(cur),
                    cavity_voxel_count: 0,
                    cavity_volume_liters: 0.0,
                    volume_by_layer_liters: Vec::new(),
                };
            }

            *layer_counts.entry(cur[1]).or_insert(0) += 1;

            for d in OFFSETS {
                let next = [cur[0] + d[0], cur[1] + d[1], cur[2] + d[2]];
                if next[1] > rim_y {
                    reached_rim = true;
                    continue;
                }
                if self.is_solid(next[0], next[1], next[2]) {
                    continue;
                }
                if visited.insert(next) {
                    queue.push_back(next);
                }
            }
        }

        let liters_per_voxel = (self.voxel_size_meters as f64).powi(3) * 1000.0;
        let cavity_voxel_count = visited.len();
        let cavity_volume_liters = cavity_voxel_count as f64 * liters_per_voxel;
        let volume_by_layer_liters = layer_counts
            .into_iter()
            .map(|(y, count)| (y, count as f64 * liters_per_voxel))
            .collect();

        WatertightReport {
            is_watertight: true,
            reached_rim,
            leak_point: None,
            cavity_voxel_count,
            cavity_volume_liters,
            volume_by_layer_liters,
        }
    }

    /// Export a 3D quantized signed-distance / occupancy byte grid for MLS-MPM
    /// compute shader collision sampling.
    ///
    /// Encoding per cell (`y * (dx * dz) + z * dx + x`):
    /// - `0..=127`: inside solid geometry (127 = boundary-adjacent solid, smaller = deeper)
    /// - `128..=255`: outside air (128 = boundary-adjacent air, larger = farther from solid)
    pub fn export_occupancy_sdf(&self, origin: [f32; 3], dims: [u32; 3], cell_size: f32) -> Vec<u8> {
        let dx = dims[0] as usize;
        let dy = dims[1] as usize;
        let dz = dims[2] as usize;
        let Some(total) = dx.checked_mul(dy).and_then(|v| v.checked_mul(dz)) else {
            return Vec::new();
        };
        if total == 0 || !cell_size.is_finite() || cell_size <= 0.0 {
            return Vec::new();
        }

        let mut solid_mask = vec![false; total];
        let inv_vs = 1.0 / self.voxel_size_meters;

        for y in 0..dy {
            let wy = origin[1] + (y as f32 + 0.5) * cell_size;
            let vy = (wy * inv_vs).floor() as i32;
            for z in 0..dz {
                let wz = origin[2] + (z as f32 + 0.5) * cell_size;
                let vz = (wz * inv_vs).floor() as i32;
                for x in 0..dx {
                    let wx = origin[0] + (x as f32 + 0.5) * cell_size;
                    let vx = (wx * inv_vs).floor() as i32;
                    let idx = y * (dx * dz) + z * dx + x;
                    solid_mask[idx] = self.is_solid(vx, vy, vz);
                }
            }
        }

        let mut dist = vec![u16::MAX; total];
        let mut queue: VecDeque<(usize, usize, usize)> = VecDeque::new();

        for y in 0..dy {
            for z in 0..dz {
                for x in 0..dx {
                    let idx = y * (dx * dz) + z * dx + x;
                    let here = solid_mask[idx];
                    let has_opposite = (x > 0 && solid_mask[idx - 1] != here)
                        || (x + 1 < dx && solid_mask[idx + 1] != here)
                        || (z > 0 && solid_mask[idx - dx] != here)
                        || (z + 1 < dz && solid_mask[idx + dx] != here)
                        || (y > 0 && solid_mask[idx - dx * dz] != here)
                        || (y + 1 < dy && solid_mask[idx + dx * dz] != here);
                    if has_opposite {
                        dist[idx] = 0;
                        queue.push_back((x, y, z));
                    }
                }
            }
        }

        while let Some((x, y, z)) = queue.pop_front() {
            let idx = y * (dx * dz) + z * dx + x;
            let next_d = dist[idx].saturating_add(1);
            let here = solid_mask[idx];

            let neighbors = [
                (x.checked_sub(1), Some(y), Some(z)),
                ((x + 1 < dx).then_some(x + 1), Some(y), Some(z)),
                (Some(x), y.checked_sub(1), Some(z)),
                (Some(x), (y + 1 < dy).then_some(y + 1), Some(z)),
                (Some(x), Some(y), z.checked_sub(1)),
                (Some(x), Some(y), (z + 1 < dz).then_some(z + 1)),
            ];

            for (nx_opt, ny_opt, nz_opt) in neighbors {
                if let (Some(nx), Some(ny), Some(nz)) = (nx_opt, ny_opt, nz_opt) {
                    let nidx = ny * (dx * dz) + nz * dx + nx;
                    if solid_mask[nidx] == here && next_d < dist[nidx] {
                        dist[nidx] = next_d;
                        queue.push_back((nx, ny, nz));
                    }
                }
            }
        }

        let mut out = vec![255u8; total];
        for i in 0..total {
            let d = dist[i].min(127) as u8;
            if solid_mask[i] {
                out[i] = 127u8.saturating_sub(d);
            } else {
                out[i] = 128u8.saturating_add(d);
            }
        }
        out
    }
}
