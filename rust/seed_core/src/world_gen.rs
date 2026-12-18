//! Deterministic procedural terrain height, biome classification, stepped megacity terraces,
//! cross-canal bridges, semantic voxel chunk generation, and deterministic region boundary hooks.

use crate::rng::SeedRng;
use crate::voxel_field::{VoxelCell, VoxelField};
use serde::{Deserialize, Serialize};

/// Canonical water surface elevation in voxel coordinates.
pub const WATER_LEVEL_Y: i32 = 4;

/// Default horizontal span (in voxels) of a single simulation region for boundary hooks.
pub const DEFAULT_REGION_SPAN_VOXELS: i32 = 64;

/// Semantic material IDs aligned with `material.rs` builtin defaults plus terrain surface classes.
pub const MAT_STONE: u16 = 1;
pub const MAT_WATER: u16 = 4;
pub const MAT_GRASS: u16 = 10;
pub const MAT_SAND: u16 = 12;
pub const MAT_ASH_ROCK: u16 = 13;

/// Palette indices used for terrain voxel cells.
pub const PALETTE_STONE: u32 = 1;
pub const PALETTE_WATER: u32 = 4;
pub const PALETTE_GRASS: u32 = 10;
pub const PALETTE_SAND: u32 = 12;
pub const PALETTE_ASH_ROCK: u32 = 13;

/// Ecological and urban biome categories sampled across the world.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum BiomeKind {
    Meadow,
    Forest,
    Highlands,
    Riverbank,
    MegacityTerrace,
    Ashlands,
}

/// Canonical 2D region grid coordinate derived from world voxel coordinates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct RegionCoord {
    pub rx: i32,
    pub rz: i32,
}

impl RegionCoord {
    /// Construct a new region coordinate `(rx, rz)`.
    pub const fn new(rx: i32, rz: i32) -> Self {
        Self { rx, rz }
    }

    /// Canonical deterministic string identifier for this region coordinate.
    pub fn canonical_id(self) -> String {
        format!("region_{}_{}", self.rx, self.rz)
    }
}

/// Deterministic region boundary descriptor used to anchor cross-region scheduling
/// and entity migration handoffs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionBoundaryHook {
    pub region_id: String,
    pub coord: RegionCoord,
    pub neighbor_ids: Vec<String>,
    pub region_seed: u64,
    pub anchor_height_y: i32,
    pub anchor_biome: BiomeKind,
    pub boundary_revision: u64,
}

/// Deterministic procedural world generator preserving a stepped megacity terrace zone
/// with a cross-canal corridor and smooth seed-derived wilderness terrain outside.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldGen {
    pub world_seed: u64,
    pub city_center: [i32; 2],
    pub city_radius_voxels: i32,
}

impl Default for WorldGen {
    fn default() -> Self {
        Self::new(0x5EED_C0DE_0001, [0, 0], 48)
    }
}

impl WorldGen {
    /// Construct a deterministic world generator anchored around `city_center`.
    pub fn new(world_seed: u64, city_center: [i32; 2], city_radius_voxels: i32) -> Self {
        Self {
            world_seed,
            city_center,
            city_radius_voxels: city_radius_voxels.max(8),
        }
    }

    /// Deterministically sample terrain surface height (in voxel Y units) at world `(wx, wz)`.
    ///
    /// Inside the reserved megacity radius (`dist <= city_radius_voxels`), generates
    /// 4 smooth stepped terraces (y = 16, 12, 8, 5) bisected by a north-south canal
    /// with an east-west stone bridge corridor crossing the canal.
    /// Outside the city reserve, derives rolling wilderness elevation from `SeedRng`.
    pub fn sample_height(&self, wx: i32, wz: i32) -> i32 {
        let dx = i64::from(wx) - i64::from(self.city_center[0]);
        let dz = i64::from(wz) - i64::from(self.city_center[1]);
        let dist = ((dx * dx + dz * dz) as f64).sqrt();
        let radius = f64::from(self.city_radius_voxels.max(8));

        if dist <= radius {
            let ratio = dist / radius;
            let terrace_height = if ratio < 0.25 {
                16
            } else if ratio < 0.50 {
                12
            } else if ratio < 0.75 {
                8
            } else {
                5
            };

            // North-south canal through the city reserve, bridged along the east-west axis (|dz| <= 2).
            let in_canal_channel = dx.abs() <= 2;
            let on_cross_canal_bridge = dz.abs() <= 2;
            if in_canal_channel && !on_cross_canal_bridge {
                return 2;
            }
            return terrace_height;
        }

        // Wilderness height derived deterministically from SeedRng lattice noise.
        let base_wild = self.sample_wilderness_elevation(wx, wz);

        // Smooth blend band just outside the city wall so cliffs do not form abruptly.
        let blend_width = 12.0_f64;
        let wild_height = if dist < radius + blend_width {
            let t = ((dist - radius) / blend_width).clamp(0.0, 1.0);
            let smooth = t * t * (3.0 - 2.0 * t);
            (5.0 * (1.0 - smooth) + f64::from(base_wild) * smooth).round() as i32
        } else {
            base_wild
        };

        if self.is_wilderness_river(wx, wz) {
            wild_height.min(WATER_LEVEL_Y - 2)
        } else {
            wild_height.max(1)
        }
    }

    /// Deterministically classify the biome at world coordinates `(wx, wz)`.
    pub fn sample_biome(&self, wx: i32, wz: i32) -> BiomeKind {
        let dx = i64::from(wx) - i64::from(self.city_center[0]);
        let dz = i64::from(wz) - i64::from(self.city_center[1]);
        let dist = ((dx * dx + dz * dz) as f64).sqrt();
        let radius = f64::from(self.city_radius_voxels.max(8));

        if dist <= radius {
            return BiomeKind::MegacityTerrace;
        }

        if self.is_wilderness_river(wx, wz) || self.distance_to_river(wx, wz) <= 4.0 {
            return BiomeKind::Riverbank;
        }

        let height = self.sample_height(wx, wz);
        if height >= 17 {
            return BiomeKind::Highlands;
        }

        let moisture = self.lattice_noise("biome_moisture", wx, wz, 32);
        let heat = self.lattice_noise("biome_heat", wx, wz, 40);

        if heat > 0.72 && moisture < 0.38 {
            BiomeKind::Ashlands
        } else if moisture > 0.56 {
            BiomeKind::Forest
        } else {
            BiomeKind::Meadow
        }
    }

    /// Generate a deterministic voxel chunk covering `[cx * chunk_size .. (cx + 1) * chunk_size)`
    /// along X and `[cz * chunk_size .. (cz + 1) * chunk_size)` along Z, populating stone bedrock,
    /// biome-appropriate surface materials (grass, stone, sand, ash rock), and canal/river water.
    pub fn generate_chunk_voxels(
        &self,
        cx: i32,
        cz: i32,
        chunk_size: i32,
        voxel_size_meters: f32,
    ) -> VoxelField {
        let size = chunk_size.max(1);
        let mut field = VoxelField::new(voxel_size_meters);
        let base_x = cx.saturating_mul(size);
        let base_z = cz.saturating_mul(size);

        for lx in 0..size {
            let wx = base_x.saturating_add(lx);
            for lz in 0..size {
                let wz = base_z.saturating_add(lz);
                let surface_y = self.sample_height(wx, wz).max(0);
                let biome = self.sample_biome(wx, wz);

                let (surface_palette, surface_mat) = match biome {
                    BiomeKind::Meadow | BiomeKind::Forest => (PALETTE_GRASS, MAT_GRASS),
                    BiomeKind::Riverbank => (PALETTE_SAND, MAT_SAND),
                    BiomeKind::Highlands | BiomeKind::MegacityTerrace => {
                        (PALETTE_STONE, MAT_STONE)
                    }
                    BiomeKind::Ashlands => (PALETTE_ASH_ROCK, MAT_ASH_ROCK),
                };

                for y in 0..=surface_y {
                    let cell = if y == surface_y {
                        VoxelCell::solid(surface_palette, surface_mat)
                    } else {
                        VoxelCell::solid(PALETTE_STONE, MAT_STONE)
                    };
                    field.set_voxel(wx, y, wz, cell);
                }

                // Fill submerged canal and riverbed cells with semantic water voxels.
                if surface_y < WATER_LEVEL_Y {
                    for wy in (surface_y + 1)..=WATER_LEVEL_Y {
                        field.set_voxel(wx, wy, wz, VoxelCell::solid(PALETTE_WATER, MAT_WATER));
                    }
                }
            }
        }

        field
    }

    /// Map a world voxel coordinate `(wx, wz)` to its containing [`RegionCoord`]
    /// for a given `region_span` (clamped to at least 1).
    pub fn region_coord_for_voxel(&self, wx: i32, wz: i32, region_span: i32) -> RegionCoord {
        let span = region_span.max(1);
        RegionCoord::new(wx.div_euclid(span), wz.div_euclid(span))
    }

    /// Return `true` when `(wx, wz)` lies on the outer 1-voxel perimeter of its region cell.
    pub fn is_on_region_boundary(&self, wx: i32, wz: i32, region_span: i32) -> bool {
        let span = region_span.max(1);
        let lx = wx.rem_euclid(span);
        let lz = wz.rem_euclid(span);
        lx == 0 || lx == span - 1 || lz == 0 || lz == span - 1
    }

    /// Deterministically derive a [`RegionBoundaryHook`] for region `(rx, rz)`,
    /// including sorted cardinal neighbor IDs, a stable region seed, and center terrain anchor.
    pub fn region_boundary_hook(&self, rx: i32, rz: i32, region_span: i32) -> RegionBoundaryHook {
        let span = region_span.max(1);
        let coord = RegionCoord::new(rx, rz);
        let region_id = coord.canonical_id();

        let mut neighbor_ids = vec![
            RegionCoord::new(rx.saturating_sub(1), rz).canonical_id(),
            RegionCoord::new(rx.saturating_add(1), rz).canonical_id(),
            RegionCoord::new(rx, rz.saturating_sub(1)).canonical_id(),
            RegionCoord::new(rx, rz.saturating_add(1)).canonical_id(),
        ];
        neighbor_ids.sort();
        neighbor_ids.dedup();

        let center_x = rx.saturating_mul(span).saturating_add(span / 2);
        let center_z = rz.saturating_mul(span).saturating_add(span / 2);
        let anchor_height_y = self.sample_height(center_x, center_z);
        let anchor_biome = self.sample_biome(center_x, center_z);
        let region_seed = mix_region_seed(self.world_seed, rx, rz);

        RegionBoundaryHook {
            region_id,
            coord,
            neighbor_ids,
            region_seed,
            anchor_height_y,
            anchor_biome,
            boundary_revision: 1,
        }
    }

    fn sample_wilderness_elevation(&self, wx: i32, wz: i32) -> i32 {
        let broad = self.lattice_noise("terrain_broad", wx, wz, 24);
        let detail = self.lattice_noise("terrain_detail", wx, wz, 8);
        let combined = broad * 0.72 + detail * 0.28;
        (4.0 + combined * 18.0).round() as i32
    }

    fn distance_to_river(&self, wx: i32, wz: i32) -> f64 {
        let meander = ((f64::from(wz) * 0.045).sin() * 9.0) + ((f64::from(wz) * 0.015).cos() * 4.0);
        let river_x = f64::from(self.city_center[0]) + meander;
        (f64::from(wx) - river_x).abs()
    }

    fn is_wilderness_river(&self, wx: i32, wz: i32) -> bool {
        self.distance_to_river(wx, wz) <= 2.2
    }

    /// Smooth bilinear value noise in `[0.0, 1.0)` derived strictly from [`SeedRng`].
    fn lattice_noise(&self, tag: &str, wx: i32, wz: i32, cell_span: i32) -> f64 {
        let span = cell_span.max(1);
        let gx0 = wx.div_euclid(span);
        let gz0 = wz.div_euclid(span);
        let gx1 = gx0.saturating_add(1);
        let gz1 = gz0.saturating_add(1);

        let fx = f64::from(wx.rem_euclid(span)) / f64::from(span);
        let fz = f64::from(wz.rem_euclid(span)) / f64::from(span);
        let sx = fx * fx * (3.0 - 2.0 * fx);
        let sz = fz * fz * (3.0 - 2.0 * fz);

        let v00 = self.grid_value(tag, gx0, gz0);
        let v10 = self.grid_value(tag, gx1, gz0);
        let v01 = self.grid_value(tag, gx0, gz1);
        let v11 = self.grid_value(tag, gx1, gz1);

        let nx0 = v00 + (v10 - v00) * sx;
        let nx1 = v01 + (v11 - v01) * sx;
        nx0 + (nx1 - nx0) * sz
    }

    fn grid_value(&self, tag: &str, gx: i32, gz: i32) -> f64 {
        let salt = ((u64::from(gx as u32)) << 32) | u64::from(gz as u32);
        let mut rng = SeedRng::from_seed(self.world_seed).fork(tag, salt);
        f64::from(rng.next_f32())
    }
}

fn mix_region_seed(world_seed: u64, rx: i32, rz: i32) -> u64 {
    let coord_bits = ((u64::from(rx as u32)) << 32) | u64::from(rz as u32);
    let mut z = world_seed
        .wrapping_add(coord_bits.wrapping_mul(0x9E37_79B9_7F4A_7C15))
        .wrapping_add(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}
