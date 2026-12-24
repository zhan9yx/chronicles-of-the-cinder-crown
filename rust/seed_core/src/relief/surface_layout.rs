//! Versioned surface patch vertex ABI (`SURFACE_LAYOUT_VERSION = 2`),
//! `CUSTOM2` / `UV2` / `COLOR` packers and decoders, deterministic 24-kit
//! natural fallbacks, and zone-boundary vertex split / greedy-merge contracts.
//!
//! Spatial & vertex attribute contract (Astra Master Blueprint §4.2 B/C):
//! - `CUSTOM0` (preserved v1+): `[lithology_norm, wetness, macro_slope_norm, soil_depth_norm]`
//! - `CUSTOM1` (preserved v1+): `[grass_weight, rock_weight, earth_weight, paving_weight]`
//! - `CUSTOM2` (new v2, `ARRAY_CUSTOM_RGBA_FLOAT`): `[road_s_m, road_d_m, zone_id, grade_id]`
//! - `UV2`     (new v2, `PackedVector2Array`): `[kit_primary, kit_secondary]` (`0..=23`)
//! - `COLOR`   (updated v2): `[linear_r, linear_g, linear_b, secondary_blend_01]`
//!
//! Integer semantic channels (`zone_id`, `grade_id`, `kit_primary`, `kit_secondary`)
//! are NEVER interpolated across triangles: vertices are split at every zone, grade,
//! kit, flag, elevation, and coordinate-domain boundary so shaders can consume them
//! cleanly without smearing.

use serde::{Deserialize, Serialize};

use super::micro_surface::SurfaceCell;
use super::road_detail::RoadGrade;
use super::street_collision::StreetSupportMode;
use super::street_section::{surface_kits, SurfaceZone};
use super::{ReliefMaterialId as Mat, Q};

/// Legacy M0 / Round-6 vertex layout version (`CUSTOM0` + `CUSTOM1` only).
pub const SURFACE_LAYOUT_VERSION_LEGACY: u32 = 1;

/// Authoritative M1-05 vertex layout version (`CUSTOM0` + `CUSTOM1` + `CUSTOM2` + `UV2` + `COLOR.a` blend).
pub const SURFACE_LAYOUT_VERSION: u32 = 2;

/// Float stride per vertex for `CUSTOM0` (`ARRAY_CUSTOM_RGBA_FLOAT`).
pub const CUSTOM0_FLOATS_PER_VERTEX: usize = 4;
/// Float stride per vertex for `CUSTOM1` (`ARRAY_CUSTOM_RGBA_FLOAT`).
pub const CUSTOM1_FLOATS_PER_VERTEX: usize = 4;
/// Float stride per vertex for `CUSTOM2` (`ARRAY_CUSTOM_RGBA_FLOAT`).
pub const CUSTOM2_FLOATS_PER_VERTEX: usize = 4;
/// Float stride per vertex for `UV2` (`PackedVector2Array`).
pub const UV2_FLOATS_PER_VERTEX: usize = 2;
/// Float stride per vertex for `COLOR` (`PackedColorArray`).
pub const COLOR_FLOATS_PER_VERTEX: usize = 4;

/// Packed float stride per structural collision slab sent across GDExtension:
/// `[center_x_local_m, center_y_world_m, center_z_local_m, size_x_m, size_y_m, size_z_m, zone_id, mode_id]`.
pub const COLLISION_BOX_FLOATS: usize = 8;

/// Sentinel `grade_id` written to `CUSTOM2.w` when a vertex lies on non-road natural ground.
pub const NO_ROAD_GRADE_ID: u8 = 255;

/// Stable longitudinal chainage rebasing period in meters (`1024 m = 256 * 4 m` kit UV period).
/// Keeps `road_s_m` in `f32`-accurate range on multi-kilometer roads without breaking 4 m tiling.
pub const ROAD_S_SEGMENT_PERIOD_M: f64 = 1024.0;

/// Maximum valid surface kit layer index (`0..=23`).
pub const MAX_SURFACE_KIT_ID: u16 = surface_kits::KIT_COUNT - 1;

/// Decoded `CUSTOM2` vertex channel values.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DecodedCustom2 {
    pub road_s_m: f32,
    pub road_d_m: f32,
    pub zone: SurfaceZone,
    pub grade: Option<RoadGrade>,
}

/// Complete packed M1-05 vertex surface attribute bundle.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SurfaceVertexAbi {
    pub custom0: [f32; 4],
    pub custom1: [f32; 4],
    pub custom2: [f32; 4],
    pub uv2: [f32; 2],
    pub color: [f32; 4],
}

/// Greedy-merge equivalence key enforcing strict vertex splitting at every semantic,
/// elevation, material, flag, and coordinate-domain boundary.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct SurfaceMergeKey {
    pub render_y_q: Q,
    pub material: Mat,
    pub zone: SurfaceZone,
    pub grade: Option<RoadGrade>,
    pub kit_primary: u16,
    pub kit_secondary: u16,
    pub flags: u8,
    pub coord_domain_id: u32,
}

impl SurfaceMergeKey {
    /// Two adjacent cells may share a greedy-merged quad if and only if every semantic,
    /// structural-height, kit, flag, and coordinate-domain invariant matches exactly.
    #[inline]
    pub const fn can_merge_with(self, other: Self) -> bool {
        self.render_y_q.0 == other.render_y_q.0
            && self.material.0 == other.material.0
            && self.zone.as_u8() == other.zone.as_u8()
            && grade_option_to_u8(self.grade) == grade_option_to_u8(other.grade)
            && self.kit_primary == other.kit_primary
            && self.kit_secondary == other.kit_secondary
            && self.flags == other.flags
            && self.coord_domain_id == other.coord_domain_id
    }

    /// True if a boundary between `self` and `other` requires split vertices so integer
    /// semantic channels (`zone`, `grade`, `kit_primary`, `kit_secondary`) never smear.
    #[inline]
    pub const fn requires_vertex_split(self, other: Self) -> bool {
        self.zone.as_u8() != other.zone.as_u8()
            || grade_option_to_u8(self.grade) != grade_option_to_u8(other.grade)
            || self.kit_primary != other.kit_primary
            || self.kit_secondary != other.kit_secondary
            || self.coord_domain_id != other.coord_domain_id
    }
}

/// Canonical string name for a [`SurfaceZone`] (matching `specs/assets/SURFACE_KIT.md` §3.1).
#[inline]
pub const fn surface_zone_name(zone: SurfaceZone) -> &'static str {
    match zone {
        SurfaceZone::Natural => "natural",
        SurfaceZone::Carriageway => "carriageway",
        SurfaceZone::Gutter => "gutter",
        SurfaceZone::Curb => "curb",
        SurfaceZone::Sidewalk => "sidewalk",
        SurfaceZone::Greenbelt => "greenbelt",
        SurfaceZone::TreePit => "tree_pit",
        SurfaceZone::Frontage => "frontage",
        SurfaceZone::Plaza => "plaza",
        SurfaceZone::Quay => "quay",
        SurfaceZone::Trail => "trail",
        SurfaceZone::Shoulder => "shoulder",
        SurfaceZone::Crossing => "crossing",
        SurfaceZone::Stairs => "stairs",
        SurfaceZone::Bridge => "bridge",
    }
}

/// Decode a numeric `RoadGrade` ID (`0..=5`) back into [`RoadGrade`].
#[inline]
pub const fn grade_from_u8(raw: u8) -> Option<RoadGrade> {
    match raw {
        0 => Some(RoadGrade::Ceremonial),
        1 => Some(RoadGrade::Commercial),
        2 => Some(RoadGrade::Residential),
        3 => Some(RoadGrade::Post),
        4 => Some(RoadGrade::Rural),
        5 => Some(RoadGrade::Trail),
        _ => None,
    }
}

/// Encode an optional [`RoadGrade`] as a deterministic byte (`0..=5`, or `255` for natural/none).
#[inline]
pub const fn grade_option_to_u8(grade: Option<RoadGrade>) -> u8 {
    match grade {
        Some(g) => g.as_u8(),
        None => NO_ROAD_GRADE_ID,
    }
}

/// Encode [`StreetSupportMode`] as a deterministic numeric code for Godot collision buffers.
#[inline]
pub const fn support_mode_to_u8(mode: StreetSupportMode) -> u8 {
    match mode {
        StreetSupportMode::AuthoritativeSurface => 0,
        StreetSupportMode::CurbStepUp => 1,
        StreetSupportMode::GutterChannel => 2,
        StreetSupportMode::GutterGrateBridge => 3,
        StreetSupportMode::ProtectedStructure => 4,
    }
}

/// Compute a stable 1024 m segment origin for long roads to preserve `f32` precision in `CUSTOM2.x`.
/// For roads under 1024 m (`0.0 <= ref_s_m < 1024.0`), returns `0.0` so `s_m` is unmodified.
#[inline]
pub fn road_s_segment_origin_m(ref_s_m: f64) -> f64 {
    if !ref_s_m.is_finite() {
        return 0.0;
    }
    (ref_s_m / ROAD_S_SEGMENT_PERIOD_M).floor() * ROAD_S_SEGMENT_PERIOD_M
}

/// Rebase a cumulative road arc length `s_m` relative to `segment_origin_m`.
#[inline]
pub fn rebase_road_s_m(s_m: f64, segment_origin_m: f64) -> f32 {
    if !s_m.is_finite() || !segment_origin_m.is_finite() {
        return 0.0;
    }
    let rebased = (s_m - segment_origin_m) as f32;
    if rebased == 0.0 { 0.0 } else { rebased }
}

/// Sanitize a floating-point road coordinate (`s_m` or `d_m`) for GPU vertex upload.
#[inline]
fn sanitize_coord_f32(v: f32) -> f32 {
    if !v.is_finite() || v == 0.0 { 0.0 } else { v }
}

/// Pack `CUSTOM2 = [roadS_m, roadD_m, zoneId as f32, gradeId as f32]`.
#[inline]
pub fn pack_custom2(
    road_s_m: f32,
    road_d_m: f32,
    zone: SurfaceZone,
    grade: Option<RoadGrade>,
) -> [f32; 4] {
    [
        sanitize_coord_f32(road_s_m),
        sanitize_coord_f32(road_d_m),
        f32::from(zone.as_u8()),
        f32::from(grade_option_to_u8(grade)),
    ]
}

/// Decode `CUSTOM2` vertex channel values back into structured fields.
#[inline]
pub fn unpack_custom2(raw: [f32; 4]) -> DecodedCustom2 {
    let zone_raw = if raw[2].is_finite() {
        raw[2].round().clamp(0.0, (SurfaceZone::COUNT - 1) as f32) as u8
    } else {
        0
    };
    let grade_raw = if raw[3].is_finite() {
        raw[3].round().clamp(0.0, f32::from(NO_ROAD_GRADE_ID)) as u8
    } else {
        NO_ROAD_GRADE_ID
    };
    DecodedCustom2 {
        road_s_m: sanitize_coord_f32(raw[0]),
        road_d_m: sanitize_coord_f32(raw[1]),
        zone: SurfaceZone::from_u8(zone_raw).unwrap_or(SurfaceZone::Natural),
        grade: grade_from_u8(grade_raw),
    }
}

/// Clamp a kit layer ID into the deterministic 24-kit range (`0..=23`).
#[inline]
pub const fn sanitize_kit_id(kit_id: u16) -> u16 {
    if kit_id < surface_kits::KIT_COUNT {
        kit_id
    } else {
        surface_kits::KIT_NATURAL_ROCK
    }
}

/// Pack `UV2 = [kit_primary as f32, kit_secondary as f32]` (`0..=23`).
#[inline]
pub fn pack_uv2(kit_primary: u16, kit_secondary: u16) -> [f32; 2] {
    [
        f32::from(sanitize_kit_id(kit_primary)),
        f32::from(sanitize_kit_id(kit_secondary)),
    ]
}

/// Decode `UV2` back into `(kit_primary, kit_secondary)` in `0..=23`.
#[inline]
pub fn unpack_uv2(raw: [f32; 2]) -> (u16, u16) {
    let decode = |v: f32| {
        if v.is_finite() {
            v.round().clamp(0.0, f32::from(MAX_SURFACE_KIT_ID)) as u16
        } else {
            surface_kits::KIT_NATURAL_ROCK
        }
    };
    (decode(raw[0]), decode(raw[1]))
}

/// Normalize an 8-bit secondary kit blend weight (`0..=255`) into `[0.0, 1.0]`.
#[inline]
pub fn blend_u8_to_f32(blend: u8) -> f32 {
    let v = f32::from(blend) / 255.0;
    if v == 0.0 { 0.0 } else { v.clamp(0.0, 1.0) }
}

/// Pack `COLOR = [linear_r, linear_g, linear_b, blend_01]`.
#[inline]
pub fn pack_vertex_color(linear_rgb: [f32; 3], blend_u8: u8) -> [f32; 4] {
    let clamp_c = |v: f32| {
        if v.is_finite() {
            let c = v.clamp(0.0, 1.0);
            if c == 0.0 { 0.0 } else { c }
        } else {
            0.0
        }
    };
    [
        clamp_c(linear_rgb[0]),
        clamp_c(linear_rgb[1]),
        clamp_c(linear_rgb[2]),
        blend_u8_to_f32(blend_u8),
    ]
}

/// Deterministic `(kit_primary, kit_secondary, blend_u8)` mapping for natural, stamped,
/// or standalone `SurfaceCell`s outside an active `RoadSurfaceSample`.
pub const fn default_kits_for_cell(cell: SurfaceCell) -> (u16, u16, u8) {
    match cell.zone {
        SurfaceZone::Gutter => {
            if cell.flags & SurfaceCell::GUTTER_GRATE != 0 {
                (
                    surface_kits::KIT_GUTTER_IRON_GRATE,
                    surface_kits::KIT_GUTTER_CHANNEL_STONE,
                    20,
                )
            } else {
                (
                    surface_kits::KIT_GUTTER_CHANNEL_STONE,
                    surface_kits::KIT_COBBLE_COMMERCIAL,
                    36,
                )
            }
        }
        SurfaceZone::Curb => (
            surface_kits::KIT_CURB_DRESSED_STONE,
            surface_kits::KIT_SIDEWALK_FLAGSTONE,
            18,
        ),
        SurfaceZone::Sidewalk => (
            surface_kits::KIT_SIDEWALK_FLAGSTONE,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
            28,
        ),
        SurfaceZone::Greenbelt => (
            surface_kits::KIT_NATURAL_MEADOW,
            surface_kits::KIT_TREE_PIT_MULCH_SOIL,
            48,
        ),
        SurfaceZone::TreePit => {
            if cell.flags & SurfaceCell::PAVED != 0 {
                (
                    surface_kits::KIT_CURB_DRESSED_STONE,
                    surface_kits::KIT_TREE_PIT_MULCH_SOIL,
                    16,
                )
            } else {
                (
                    surface_kits::KIT_TREE_PIT_MULCH_SOIL,
                    surface_kits::KIT_NATURAL_SOIL,
                    42,
                )
            }
        }
        SurfaceZone::Frontage => (
            surface_kits::KIT_FRONTAGE_APRON_TILE,
            surface_kits::KIT_SIDEWALK_FLAGSTONE,
            24,
        ),
        SurfaceZone::Plaza => (
            surface_kits::KIT_PLAZA_MOSAIC_ASHLAR,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
            24,
        ),
        SurfaceZone::Quay => (
            surface_kits::KIT_QUAY_HARBOR_SLAB,
            surface_kits::KIT_CURB_DRESSED_STONE,
            24,
        ),
        SurfaceZone::Trail => (
            surface_kits::KIT_TRAIL_COMPACTED_DUFF,
            surface_kits::KIT_NATURAL_SOIL,
            64,
        ),
        SurfaceZone::Shoulder => match cell.material {
            Mat::SCREE => (
                surface_kits::KIT_GRAVEL_SHOULDER,
                surface_kits::KIT_NATURAL_SOIL,
                96,
            ),
            _ => (
                surface_kits::KIT_NATURAL_SOIL,
                surface_kits::KIT_NATURAL_MEADOW,
                128,
            ),
        },
        SurfaceZone::Crossing => (
            surface_kits::KIT_CROSSING_SETT,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
            16,
        ),
        SurfaceZone::Stairs => (
            surface_kits::KIT_STAIR_TREAD_STONE,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
            16,
        ),
        SurfaceZone::Bridge => (
            surface_kits::KIT_BRIDGE_DECK_MASONRY,
            surface_kits::KIT_ASHLAR_CEREMONIAL,
            16,
        ),
        SurfaceZone::Carriageway => match cell.material {
            Mat::ASHLAR => (
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                surface_kits::KIT_CURB_DRESSED_STONE,
                16,
            ),
            Mat::COBBLE => (
                surface_kits::KIT_COBBLE_COMMERCIAL,
                surface_kits::KIT_RUTTED_EARTH_TRACK,
                32,
            ),
            Mat::SCREE => (
                surface_kits::KIT_GRAVEL_SHOULDER,
                surface_kits::KIT_RUTTED_EARTH_TRACK,
                96,
            ),
            _ => (
                surface_kits::KIT_RUTTED_EARTH_TRACK,
                surface_kits::KIT_NATURAL_SOIL,
                64,
            ),
        },
        SurfaceZone::Natural => match cell.material {
            Mat::GRASS_MEADOW | Mat::FOLIAGE => (
                surface_kits::KIT_NATURAL_MEADOW,
                surface_kits::KIT_NATURAL_SOIL,
                32,
            ),
            Mat::SOIL | Mat::ALLUVIAL_SILT => (
                surface_kits::KIT_NATURAL_SOIL,
                surface_kits::KIT_NATURAL_FOREST_DUFF,
                48,
            ),
            Mat::FOREST_DUFF => (
                surface_kits::KIT_NATURAL_FOREST_DUFF,
                surface_kits::KIT_NATURAL_SOIL,
                48,
            ),
            Mat::SCREE => (
                surface_kits::KIT_NATURAL_SCREE,
                surface_kits::KIT_NATURAL_ROCK,
                64,
            ),
            Mat::SAND => (
                surface_kits::KIT_NATURAL_SAND,
                surface_kits::KIT_NATURAL_SOIL,
                24,
            ),
            Mat::ASHLAR | Mat::PLINTH_MASONRY | Mat::RETAINING_MASONRY => (
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                surface_kits::KIT_NATURAL_ROCK,
                16,
            ),
            Mat::TILE => (
                surface_kits::KIT_FRONTAGE_APRON_TILE,
                surface_kits::KIT_SIDEWALK_FLAGSTONE,
                20,
            ),
            Mat::COBBLE => (
                surface_kits::KIT_COBBLE_COMMERCIAL,
                surface_kits::KIT_NATURAL_SOIL,
                32,
            ),
            Mat::BRIDGE_MASONRY => (
                surface_kits::KIT_BRIDGE_DECK_MASONRY,
                surface_kits::KIT_ASHLAR_CEREMONIAL,
                16,
            ),
            Mat::WATER_CHANNEL_STONE => (
                surface_kits::KIT_GUTTER_CHANNEL_STONE,
                surface_kits::KIT_NATURAL_ROCK,
                24,
            ),
            _ => (
                surface_kits::KIT_NATURAL_ROCK,
                surface_kits::KIT_NATURAL_SCREE,
                36,
            ),
        },
    }
}

/// Summary of vertex-ABI verification across a meshed patch.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SurfaceAbiCheckReport {
    pub vertex_count: usize,
    pub triangle_count: usize,
    pub layout_version: u32,
}

/// Strictly verify that an indexed surface mesh conforms to the M1-05 v2 vertex ABI:
/// - All buffers (`custom2`, `uv2`, `colors`) have matching lengths and finite values.
/// - All `UV2` kit IDs lie in `0..24` (`surface_kits::KIT_COUNT`).
/// - All `CUSTOM2.z` zone IDs lie in `0..15` (`SurfaceZone::COUNT`) and `CUSTOM2.w` grade IDs
///   lie in `0..=5` or `NO_ROAD_GRADE_ID (255)`.
/// - Every triangle's 3 vertices share IDENTICAL `(zone_id, grade_id, kit_primary, kit_secondary)`
///   (proving vertices are split at every zone/grade/kit seam with zero shader smearing!).
pub fn verify_surface_mesh_abi(
    vertex_count: usize,
    indices: &[i32],
    colors: &[[f32; 4]],
    custom0: &[f32],
    custom1: &[f32],
    custom2: &[f32],
    uv2: &[[f32; 2]],
) -> Result<SurfaceAbiCheckReport, String> {
    if colors.len() != vertex_count {
        return Err(format!(
            "colors len {} != vertex_count {vertex_count}",
            colors.len()
        ));
    }
    if custom0.len() != vertex_count * CUSTOM0_FLOATS_PER_VERTEX {
        return Err(format!(
            "custom0 len {} != {}",
            custom0.len(),
            vertex_count * CUSTOM0_FLOATS_PER_VERTEX
        ));
    }
    if custom1.len() != vertex_count * CUSTOM1_FLOATS_PER_VERTEX {
        return Err(format!(
            "custom1 len {} != {}",
            custom1.len(),
            vertex_count * CUSTOM1_FLOATS_PER_VERTEX
        ));
    }
    if custom2.len() != vertex_count * CUSTOM2_FLOATS_PER_VERTEX {
        return Err(format!(
            "custom2 len {} != {}",
            custom2.len(),
            vertex_count * CUSTOM2_FLOATS_PER_VERTEX
        ));
    }
    if uv2.len() != vertex_count {
        return Err(format!("uv2 len {} != vertex_count {vertex_count}", uv2.len()));
    }
    if indices.len() % 3 != 0 {
        return Err(format!("indices len {} is not a multiple of 3", indices.len()));
    }

    for v in 0..vertex_count {
        let c = colors[v];
        if !c.iter().all(|f| f.is_finite()) || !(0.0..=1.0).contains(&c[3]) {
            return Err(format!("vertex {v} has invalid COLOR {c:?}"));
        }
        let c2 = &custom2[v * 4..v * 4 + 4];
        if !c2.iter().all(|f| f.is_finite()) {
            return Err(format!("vertex {v} has non-finite CUSTOM2 {c2:?}"));
        }
        let zone_f = c2[2];
        if zone_f < 0.0 || zone_f >= SurfaceZone::COUNT as f32 || (zone_f - zone_f.round()).abs() > 1e-5 {
            return Err(format!("vertex {v} has invalid CUSTOM2.z zone_id {zone_f}"));
        }
        let grade_f = c2[3];
        let grade_u = grade_f.round() as i32;
        if (grade_f - grade_f.round()).abs() > 1e-5
            || !((0..=5).contains(&grade_u) || grade_u == i32::from(NO_ROAD_GRADE_ID))
        {
            return Err(format!("vertex {v} has invalid CUSTOM2.w grade_id {grade_f}"));
        }
        let u = uv2[v];
        for (ch, &val) in u.iter().enumerate() {
            if !val.is_finite()
                || val < 0.0
                || val >= f32::from(surface_kits::KIT_COUNT)
                || (val - val.round()).abs() > 1e-5
            {
                return Err(format!("vertex {v} has invalid UV2[{ch}] kit_id {val}"));
            }
        }
    }

    for (tri_idx, tri) in indices.chunks_exact(3).enumerate() {
        let i0 = usize::try_from(tri[0])
            .map_err(|_| format!("triangle {tri_idx} has negative index {}", tri[0]))?;
        let i1 = usize::try_from(tri[1])
            .map_err(|_| format!("triangle {tri_idx} has negative index {}", tri[1]))?;
        let i2 = usize::try_from(tri[2])
            .map_err(|_| format!("triangle {tri_idx} has negative index {}", tri[2]))?;
        if i0 >= vertex_count || i1 >= vertex_count || i2 >= vertex_count {
            return Err(format!(
                "triangle {tri_idx} index out of bounds ({i0}, {i1}, {i2}) >= {vertex_count}"
            ));
        }
        let z0 = custom2[i0 * 4 + 2];
        let g0 = custom2[i0 * 4 + 3];
        let u0 = uv2[i0];
        for &ix in &[i1, i2] {
            if custom2[ix * 4 + 2] != z0 || custom2[ix * 4 + 3] != g0 {
                return Err(format!(
                    "triangle {tri_idx} smears zone/grade across vertices: ({z0}, {g0}) vs ({}, {})",
                    custom2[ix * 4 + 2],
                    custom2[ix * 4 + 3]
                ));
            }
            if uv2[ix] != u0 {
                return Err(format!(
                    "triangle {tri_idx} smears UV2 kit layers across vertices: {u0:?} vs {:?}",
                    uv2[ix]
                ));
            }
        }
    }

    Ok(SurfaceAbiCheckReport {
        vertex_count,
        triangle_count: indices.len() / 3,
        layout_version: SURFACE_LAYOUT_VERSION,
    })
}
