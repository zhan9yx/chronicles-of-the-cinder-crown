//! Sparse 16x16x16 brick voxel world with Euclidean negative-coordinate addressing,
//! 1-cell cross-brick halo sampling (26-neighborhood AO), dirty-brick tracking,
//! material table revisioning, read-only `FieldView`, 3D greedy box collider generation,
//! watertight cavity BFS flood-fill, and 3D occupancy/SDF grid export.

use crate::cvox::CvoxModel;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};

pub const BRICK_SIZE: usize = 16;
pub const BRICK_VOLUME: usize = BRICK_SIZE * BRICK_SIZE * BRICK_SIZE;

/// 1-voxel halo border around each 16x16x16 brick for cross-brick face culling and 26-neighborhood AO.
pub const HALO_PADDING: usize = 1;
pub const HALO_BRICK_SIZE: usize = BRICK_SIZE + 2 * HALO_PADDING;
pub const HALO_BRICK_VOLUME: usize = HALO_BRICK_SIZE * HALO_BRICK_SIZE * HALO_BRICK_SIZE;

/// Deterministic 26-neighborhood offsets (excluding `[0, 0, 0]`) ordered by `(dy, dz, dx)`.
pub const NEIGHBOR_26_OFFSETS: [[i32; 3]; 26] = [
    [-1, -1, -1],
    [0, -1, -1],
    [1, -1, -1],
    [-1, -1, 0],
    [0, -1, 0],
    [1, -1, 0],
    [-1, -1, 1],
    [0, -1, 1],
    [1, -1, 1],
    [-1, 0, -1],
    [0, 0, -1],
    [1, 0, -1],
    [-1, 0, 0],
    [1, 0, 0],
    [-1, 0, 1],
    [0, 0, 1],
    [1, 0, 1],
    [-1, 1, -1],
    [0, 1, -1],
    [1, 1, -1],
    [-1, 1, 0],
    [0, 1, 0],
    [1, 1, 0],
    [-1, 1, 1],
    [0, 1, 1],
    [1, 1, 1],
];

/// Split a signed world voxel coordinate into `(brick_coord, local_index)` using Euclidean division.
///
/// Examples:
/// - `0` -> `(0, 0)`
/// - `-1` -> `(-1, 15)`
/// - `-16` -> `(-1, 0)`
/// - `-17` -> `(-2, 15)`
#[inline]
pub const fn split_voxel_coord(coord: i32) -> (i32, usize) {
    let size = BRICK_SIZE as i32;
    (coord.div_euclid(size), coord.rem_euclid(size) as usize)
}

/// Split 3D signed world voxel coordinates into `(brick_coord, local_coords)` using Euclidean division.
#[inline]
pub const fn split_voxel_coords(x: i32, y: i32, z: i32) -> ((i32, i32, i32), (usize, usize, usize)) {
    let (bx, lx) = split_voxel_coord(x);
    let (by, ly) = split_voxel_coord(y);
    let (bz, lz) = split_voxel_coord(z);
    ((bx, by, bz), (lx, ly, lz))
}

/// Compute the world voxel origin `(ox, oy, oz)` of brick `(bx, by, bz)`.
#[inline]
pub const fn brick_origin(brick: (i32, i32, i32)) -> [i32; 3] {
    let size = BRICK_SIZE as i32;
    [
        brick.0.saturating_mul(size),
        brick.1.saturating_mul(size),
        brick.2.saturating_mul(size),
    ]
}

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

/// Padded 18x18x18 snapshot of a 16x16x16 brick plus its 1-voxel cross-brick halo.
///
/// Local coordinates `lx, ly, lz` span `-1..=16`, providing O(1) access to all 6 face neighbors
/// and all 26 corner/edge neighbors without hash-map lookups during meshing.
#[derive(Debug, Clone)]
pub struct BrickHalo {
    brick: (i32, i32, i32),
    cells: Box<[VoxelCell]>,
}

impl BrickHalo {
    #[inline]
    fn halo_index(hx: usize, hy: usize, hz: usize) -> usize {
        hy * (HALO_BRICK_SIZE * HALO_BRICK_SIZE) + hz * HALO_BRICK_SIZE + hx
    }

    pub fn brick_coord(&self) -> (i32, i32, i32) {
        self.brick
    }

    /// Sample a cell in brick-local coordinates `-1..=16` (returns `None` if out of halo range or air).
    #[inline]
    pub fn sample_local(&self, lx: i32, ly: i32, lz: i32) -> Option<VoxelCell> {
        let pad = HALO_PADDING as i32;
        let max_h = HALO_BRICK_SIZE as i32;
        let hx = lx.checked_add(pad)?;
        let hy = ly.checked_add(pad)?;
        let hz = lz.checked_add(pad)?;
        if hx < 0 || hx >= max_h || hy < 0 || hy >= max_h || hz < 0 || hz >= max_h {
            return None;
        }
        let cell = self
            .cells
            .get(Self::halo_index(hx as usize, hy as usize, hz as usize))
            .copied()?;
        if cell.solid { Some(cell) } else { None }
    }

    /// Returns true if the cell at brick-local coordinates `-1..=16` is solid.
    #[inline]
    pub fn is_solid_local(&self, lx: i32, ly: i32, lz: i32) -> bool {
        self.sample_local(lx, ly, lz).is_some()
    }

    /// Sample all 26 neighbors around interior brick-local voxel `(lx, ly, lz)` (`0..16`).
    pub fn sample_26_local(&self, lx: i32, ly: i32, lz: i32) -> [Option<VoxelCell>; 26] {
        let mut out = [None; 26];
        for (i, d) in NEIGHBOR_26_OFFSETS.iter().enumerate() {
            out[i] = self.sample_local(
                lx.saturating_add(d[0]),
                ly.saturating_add(d[1]),
                lz.saturating_add(d[2]),
            );
        }
        out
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

/// Immutable borrowed read-only view over a `VoxelField` for deterministic meshing and queries.
#[derive(Debug, Clone, Copy)]
pub struct FieldView<'a> {
    field: &'a VoxelField,
}

impl<'a> FieldView<'a> {
    #[inline]
    pub fn voxel_size_meters(&self) -> f32 {
        self.field.voxel_size_meters()
    }

    #[inline]
    pub fn material_table_revision(&self) -> u64 {
        self.field.material_table_revision()
    }

    #[inline]
    pub fn brick_count(&self) -> usize {
        self.field.brick_count()
    }

    #[inline]
    pub fn solid_voxel_count(&self) -> usize {
        self.field.solid_voxel_count()
    }

    #[inline]
    pub fn get_voxel(&self, x: i32, y: i32, z: i32) -> Option<VoxelCell> {
        self.field.get_voxel(x, y, z)
    }

    #[inline]
    pub fn is_solid(&self, x: i32, y: i32, z: i32) -> bool {
        self.field.is_solid(x, y, z)
    }

    #[inline]
    pub fn has_brick(&self, brick: (i32, i32, i32)) -> bool {
        self.field.bricks.contains_key(&brick)
    }

    #[inline]
    pub fn get_brick(&self, brick: (i32, i32, i32)) -> Option<&'a VoxelBrick> {
        self.field.bricks.get(&brick)
    }

    /// Return all occupied brick coordinates sorted deterministically by `(by, bz, bx)`.
    pub fn sorted_brick_coords(&self) -> Vec<(i32, i32, i32)> {
        self.field.sorted_brick_coords()
    }

    /// Build a 1-voxel padded `BrickHalo` for `brick`, sampling across negative/positive boundaries.
    pub fn sample_brick_halo(&self, brick: (i32, i32, i32)) -> BrickHalo {
        self.field.sample_brick_halo(brick)
    }

    /// Sample all 26 neighbors around world voxel `(x, y, z)`.
    pub fn sample_26_neighborhood(&self, x: i32, y: i32, z: i32) -> [Option<VoxelCell>; 26] {
        self.field.sample_26_neighborhood(x, y, z)
    }

    pub fn solid_bounds(&self) -> Option<([i32; 3], [i32; 3])> {
        self.field.solid_bounds()
    }

    #[inline]
    pub fn field(&self) -> &'a VoxelField {
        self.field
    }
}

#[derive(Debug, Clone)]
pub struct VoxelField {
    bricks: HashMap<(i32, i32, i32), VoxelBrick>,
    voxel_size_meters: f32,
    dirty_bricks: BTreeSet<(i32, i32, i32)>,
    material_table_revision: u64,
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
            dirty_bricks: BTreeSet::new(),
            material_table_revision: 1,
        }
    }

    /// Borrow a read-only `FieldView` for deterministic meshing and analysis.
    pub fn view(&self) -> FieldView<'_> {
        FieldView { field: self }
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
            field.set_voxel(
                x,
                y,
                z,
                VoxelCell::solid(palette_idx, entry.semantic_material_id),
            );
        }

        field
    }

    /// Build a sparse `VoxelField` from a decoded `.cvox` model storing packed RGB (`0x00RRGGBB`)
    /// directly in `VoxelCell::palette_index` for atlas meshing.
    pub fn from_cvox_packed_rgb(model: &CvoxModel, air_semantic_id: u16) -> Self {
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
            let packed_rgb =
                ((entry.r as u32) << 16) | ((entry.g as u32) << 8) | (entry.b as u32);
            field.set_voxel(
                x,
                y,
                z,
                VoxelCell::solid(packed_rgb, entry.semantic_material_id),
            );
        }

        field
    }

    pub fn voxel_size_meters(&self) -> f32 {
        self.voxel_size_meters
    }

    pub fn material_table_revision(&self) -> u64 {
        self.material_table_revision
    }

    /// Set the active semantic material table revision. When the revision changes,
    /// all currently occupied bricks are marked dirty so downstream meshes rebuild.
    pub fn set_material_table_revision(&mut self, revision: u64) {
        if self.material_table_revision != revision {
            self.material_table_revision = revision;
            let coords: Vec<(i32, i32, i32)> = self.bricks.keys().copied().collect();
            for brick in coords {
                self.dirty_bricks.insert(brick);
            }
        }
    }

    /// Increment the material table revision and mark all occupied bricks dirty.
    pub fn bump_material_table_revision(&mut self) -> u64 {
        let next = self.material_table_revision.saturating_add(1);
        self.set_material_table_revision(next);
        next
    }

    /// Manually mark a brick coordinate dirty for incremental remeshing.
    pub fn mark_dirty_brick(&mut self, brick: (i32, i32, i32)) {
        self.dirty_bricks.insert(brick);
    }

    /// Returns the number of currently tracked dirty bricks.
    pub fn dirty_brick_count(&self) -> usize {
        self.dirty_bricks.len()
    }

    /// Returns true if `brick` is currently marked dirty.
    pub fn is_brick_dirty(&self, brick: (i32, i32, i32)) -> bool {
        self.dirty_bricks.contains(&brick)
    }

    /// Drain and return all dirty brick coordinates in deterministic sorted order.
    pub fn take_dirty_bricks(&mut self) -> Vec<(i32, i32, i32)> {
        let taken: Vec<(i32, i32, i32)> = self.dirty_bricks.iter().copied().collect();
        self.dirty_bricks.clear();
        taken
    }

    pub fn brick_count(&self) -> usize {
        self.bricks.len()
    }

    pub fn bricks(&self) -> &HashMap<(i32, i32, i32), VoxelBrick> {
        &self.bricks
    }

    /// Return all occupied brick coordinates sorted deterministically by `(by, bz, bx)`.
    pub fn sorted_brick_coords(&self) -> Vec<(i32, i32, i32)> {
        let mut coords: Vec<(i32, i32, i32)> = self
            .bricks
            .iter()
            .filter_map(|(&coord, brick)| if brick.is_empty() { None } else { Some(coord) })
            .collect();
        coords.sort_unstable_by_key(|&(bx, by, bz)| (by, bz, bx));
        coords
    }

    pub fn solid_voxel_count(&self) -> usize {
        self.bricks.values().map(|b| b.solid_count() as usize).sum()
    }

    #[inline]
    fn split_coord(coord: i32) -> (i32, usize) {
        split_voxel_coord(coord)
    }

    fn mark_dirty_with_boundary_halos(&mut self, key: (i32, i32, i32), lx: usize, ly: usize, lz: usize) {
        let x_offsets: &[i32] = if lx == 0 {
            &[0, -1]
        } else if lx + 1 == BRICK_SIZE {
            &[0, 1]
        } else {
            &[0]
        };
        let y_offsets: &[i32] = if ly == 0 {
            &[0, -1]
        } else if ly + 1 == BRICK_SIZE {
            &[0, 1]
        } else {
            &[0]
        };
        let z_offsets: &[i32] = if lz == 0 {
            &[0, -1]
        } else if lz + 1 == BRICK_SIZE {
            &[0, 1]
        } else {
            &[0]
        };

        for &dx in x_offsets {
            for &dy in y_offsets {
                for &dz in z_offsets {
                    let nb = (
                        key.0.saturating_add(dx),
                        key.1.saturating_add(dy),
                        key.2.saturating_add(dz),
                    );
                    self.dirty_bricks.insert(nb);
                }
            }
        }
    }

    pub fn set_voxel(&mut self, x: i32, y: i32, z: i32, cell: VoxelCell) {
        let (bx, lx) = Self::split_coord(x);
        let (by, ly) = Self::split_coord(y);
        let (bz, lz) = Self::split_coord(z);
        let key = (bx, by, bz);

        let prev = self
            .bricks
            .get(&key)
            .and_then(|b| b.get(lx, ly, lz))
            .unwrap_or_else(VoxelCell::empty);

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
            if prev.solid {
                self.mark_dirty_with_boundary_halos(key, lx, ly, lz);
            }
            return;
        }

        let brick = self.bricks.entry(key).or_insert_with(VoxelBrick::new);
        brick.set(lx, ly, lz, cell);
        if prev != cell {
            self.mark_dirty_with_boundary_halos(key, lx, ly, lz);
        }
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

    /// Build a 1-voxel padded `BrickHalo` covering local coordinates `-1..=16` around `brick`.
    ///
    /// Samples the center brick and all 26 surrounding bricks (including negative brick coordinates).
    pub fn sample_brick_halo(&self, brick: (i32, i32, i32)) -> BrickHalo {
        let mut cells = vec![VoxelCell::empty(); HALO_BRICK_VOLUME].into_boxed_slice();
        let origin = brick_origin(brick);
        let pad = HALO_PADDING as i32;

        // Fast path: populate center 16x16x16 directly from the center brick if present.
        if let Some(center) = self.bricks.get(&brick) {
            for ly in 0..BRICK_SIZE {
                let hy = ly + HALO_PADDING;
                for lz in 0..BRICK_SIZE {
                    let hz = lz + HALO_PADDING;
                    for lx in 0..BRICK_SIZE {
                        if let Some(cell) = center.get(lx, ly, lz) {
                            if cell.solid {
                                let hx = lx + HALO_PADDING;
                                let hidx = BrickHalo::halo_index(hx, hy, hz);
                                if let Some(slot) = cells.get_mut(hidx) {
                                    *slot = cell;
                                }
                            }
                        }
                    }
                }
            }
        }

        // Populate the 1-voxel border shell (faces, edges, and corners) from neighbor bricks.
        let max_h = HALO_BRICK_SIZE;
        for hy in 0..max_h {
            let ly = hy as i32 - pad;
            let wy = origin[1].saturating_add(ly);
            for hz in 0..max_h {
                let lz = hz as i32 - pad;
                let wz = origin[2].saturating_add(lz);
                let y_border = hy == 0 || hy + 1 == max_h;
                let z_border = hz == 0 || hz + 1 == max_h;
                for hx in 0..max_h {
                    if !y_border && !z_border && hx > 0 && hx + 1 < max_h {
                        continue;
                    }
                    let lx = hx as i32 - pad;
                    let wx = origin[0].saturating_add(lx);
                    if let Some(cell) = self.get_voxel(wx, wy, wz) {
                        if cell.solid {
                            let hidx = BrickHalo::halo_index(hx, hy, hz);
                            if let Some(slot) = cells.get_mut(hidx) {
                                *slot = cell;
                            }
                        }
                    }
                }
            }
        }

        BrickHalo { brick, cells }
    }

    /// Sample all 26 neighbors around world coordinate `(x, y, z)` in deterministic `(dy, dz, dx)` order.
    pub fn sample_26_neighborhood(&self, x: i32, y: i32, z: i32) -> [Option<VoxelCell>; 26] {
        let mut out = [None; 26];
        for (i, d) in NEIGHBOR_26_OFFSETS.iter().enumerate() {
            let cell = self.get_voxel(
                x.saturating_add(d[0]),
                y.saturating_add(d[1]),
                z.saturating_add(d[2]),
            );
            out[i] = cell.filter(|c| c.solid);
        }
        out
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
            let ox = bx.saturating_mul(BRICK_SIZE as i32);
            let oy = by.saturating_mul(BRICK_SIZE as i32);
            let oz = bz.saturating_mul(BRICK_SIZE as i32);
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    for lx in 0..BRICK_SIZE {
                        if brick.get(lx, ly, lz).map_or(false, |c| c.solid) {
                            let wx = ox.saturating_add(lx as i32);
                            let wy = oy.saturating_add(ly as i32);
                            let wz = oz.saturating_add(lz as i32);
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
            let ox = bx.saturating_mul(BRICK_SIZE as i32);
            let oy = by.saturating_mul(BRICK_SIZE as i32);
            let oz = bz.saturating_mul(BRICK_SIZE as i32);
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    for lx in 0..BRICK_SIZE {
                        if brick.get(lx, ly, lz).map_or(false, |c| c.solid) {
                            let pos = (
                                ox.saturating_add(lx as i32),
                                oy.saturating_add(ly as i32),
                                oz.saturating_add(lz as i32),
                            );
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
