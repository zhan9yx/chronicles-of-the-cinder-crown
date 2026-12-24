//! Local, stepped 8 m patches for near-field collision and rendering.
//! An owned half-open 160 x 160 tile has one extra sample on *each* side.
//! Meshers can use the higher cell's side face at a step without querying
//! another tile or synthesizing a skirt. X varies fastest in every raster.
//!
//! M1-04 elevation authority split:
//! - `structural_delta_mm` carries real structural geometry (100-150 mm curbs,
//!   -50..-100 mm gutters, -25..-75 mm wheel ruts, 50-150 mm shoulders, 50 mm natural
//!   terraces) and feeds [`SurfaceCell::structural_height_q`] and collision spans.
//! - `cosmetic_delta_mm` carries bounded micro-detail (`±12 mm <= V07_WALKABLE_VISUAL_ERROR_MAX_Q`)
//!   for fine stone wear/bevels without polluting walkable collision.

use serde::Serialize;

use super::road_detail::{noise, DetailedRoad};
use super::stamp_blend::StampPlacement;
use super::street_section::{road_sample_flags, SurfaceZone, MAX_COSMETIC_DETAIL_MM};
use super::surface::{default_surface_sample, encode_surface, PackedSurfaceChannels};
use super::{
    PointQ, ReliefMaterialId as Mat, SiteError, SiteSample, SiteSurface, SpanFlags, SurfaceClass,
    SurfaceHit, SurfaceLayer, Q, Q_PER_MM, V07_WALKABLE_VISUAL_ERROR_MAX_Q,
};

pub const MICRO_STEP_Q: Q = Q(50 * Q_PER_MM);
pub const PATCH_SIDE: i64 = 160;
pub const PATCH_STRIDE: usize = PATCH_SIDE as usize + 2;
pub const PATCH_SIZE_Q: Q = Q(PATCH_SIDE * MICRO_STEP_Q.0);
pub const MAX_DELTA_MM: i16 = 300;
/// Maximum bounded cosmetic micro-detail in mm (`12 mm < 16 mm = V07_WALKABLE_VISUAL_ERROR_MAX_Q`).
pub const MAX_COSMETIC_DELTA_MM: i16 = MAX_COSMETIC_DETAIL_MM;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct SurfaceMasks {
    pub doorway: bool,
    pub bridge: bool,
    pub water: bool,
    pub stairs: bool,
    pub protected: bool,
}

impl SurfaceMasks {
    pub fn locked(self) -> bool {
        self.doorway || self.bridge || self.water || self.stairs || self.protected
    }
}

/// All samples on a patch must belong to the same vertical layer. Use
/// SurfaceQuery::support_below when a bridge and road overlap in XZ.
#[derive(Clone, Copy, Debug)]
pub struct SurfaceBase {
    pub y_q: Q,
    pub material: Mat,
    pub moisture: u8,
    pub masks: SurfaceMasks,
}

impl From<SurfaceHit> for SurfaceBase {
    fn from(hit: SurfaceHit) -> Self {
        let flags = SpanFlags::new(hit.flags);
        Self {
            y_q: hit.y_q,
            material: hit.material,
            moisture: 0,
            masks: SurfaceMasks {
                bridge: flags.intersects(SpanFlags::BRIDGE_DECK),
                water: flags.intersects(SpanFlags::WATER_CHANNEL),
                stairs: flags.intersects(SpanFlags::STAIR_STEP),
                protected: flags.intersects(
                    SpanFlags::PROTECTED
                        | SpanFlags::EDIT_LOCKED
                        | SpanFlags::MASONRY_PLINTH
                        | SpanFlags::LOAD_BEARING,
                ),
                ..Default::default()
            },
        }
    }
}

impl From<SiteSample> for SurfaceBase {
    fn from(sample: SiteSample) -> Self {
        Self {
            y_q: sample.engineered_y_q,
            material: sample.material.to_relief_material(),
            moisture: (sample.moisture * 255.).round() as u8,
            masks: SurfaceMasks {
                water: sample.shore_distance_m < 0.
                    || sample.material == SurfaceClass::WaterSurface,
                ..Default::default()
            },
        }
    }
}

fn paving(mat: Mat) -> bool {
    matches!(
        mat,
        Mat::COBBLE
            | Mat::ASHLAR
            | Mat::TILE
            | Mat::BRIDGE_MASONRY
            | Mat::RETAINING_MASONRY
            | Mat::PLINTH_MASONRY
            | Mat::WATER_CHANNEL_STONE
    )
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SurfaceCell {
    pub base_y_q: Q,
    /// Combined total height delta in mm (`structural_delta_mm + cosmetic_delta_mm`, clamped).
    pub height_delta_mm: i16,
    /// Authoritative structural elevation delta in mm (curbs, gutters, ruts, sidewalks, terraces).
    /// Enters [`Self::structural_height_q`] and collision spans.
    pub structural_delta_mm: i16,
    /// Bounded cosmetic micro-detail in mm (`±MAX_COSMETIC_DELTA_MM`). Never enters collision.
    pub cosmetic_delta_mm: i16,
    pub material: Mat,
    /// Frozen semantic surface zone (`0..=14`).
    pub zone: SurfaceZone,
    /// Winner's stamp weight or road influence, 0..=255.
    pub coverage: u8,
    pub flags: u8,
}

impl SurfaceCell {
    pub const PROTECTED: u8 = 1;
    pub const ROAD: u8 = 2;
    pub const STAMP: u8 = 4;
    pub const PAVED: u8 = 8;
    pub const NO_GRASS: u8 = 16;
    /// Drainage gutter covered by a walkable bridge grate.
    pub const GUTTER_GRATE: u8 = 32;
    /// Raised curb step-up lip (`+100..+150 mm`).
    pub const CURB_STEP: u8 = 64;
    /// Lies on a `SurfaceZone` transition seam (vertex split hint for M1-05).
    pub const ZONE_SEAM: u8 = 128;

    /// Combined physical/visual top (`base_y_q + height_delta_mm`).
    pub fn height_q(self) -> Q {
        self.base_y_q
            .saturating_add(Q(i64::from(self.height_delta_mm) * Q_PER_MM))
    }

    /// Authoritative structural elevation for collision, character foot support, and navigation.
    /// Preserves real 100-150 mm curbs, -50..-100 mm gutters, and -25..-75 mm ruts without squashing.
    pub fn structural_height_q(self) -> Q {
        self.base_y_q
            .saturating_add(Q(i64::from(self.structural_delta_mm) * Q_PER_MM))
    }

    /// Bounded cosmetic micro-detail offset in `Q` (clamped within `±MAX_COSMETIC_DELTA_MM`).
    pub fn cosmetic_offset_q(self) -> Q {
        let clamped = self
            .cosmetic_delta_mm
            .clamp(-MAX_COSMETIC_DELTA_MM, MAX_COSMETIC_DELTA_MM);
        Q(i64::from(clamped) * Q_PER_MM)
    }

    /// Full render elevation (`structural_height_q() + cosmetic_offset_q()`), for M1-05 meshes
    /// paired with authoritative structural collision.
    pub fn render_height_q(self) -> Q {
        self.structural_height_q()
            .saturating_add(self.cosmetic_offset_q())
    }

    /// For legacy meshes whose collider still follows the v0.7 grading plan.
    pub fn visual_only_height_q(self) -> Q {
        let limit = V07_WALKABLE_VISUAL_ERROR_MAX_Q.0;
        self.base_y_q.saturating_add(Q(
            (i64::from(self.height_delta_mm) * Q_PER_MM).clamp(-limit, limit)
        ))
    }

    pub fn grass_allowed(self) -> bool {
        self.flags & (Self::NO_GRASS | Self::PAVED) == 0
    }

    /// Keep material grass weights and instance scatter exclusion in sync.
    pub fn channels(self, normal: [f32; 3], slope_rad: f32) -> PackedSurfaceChannels {
        let mut sample = default_surface_sample(self.material, normal, slope_rad);
        if !self.grass_allowed() {
            sample.weights[2] += sample.weights[0];
            sample.weights[0] = 0.;
        }
        encode_surface(&sample)
    }
}

/// Borrow reusable inputs for the active neighbourhood, never a whole-world raster.
#[derive(Debug, Default)]
pub struct SurfaceField<'a> {
    pub seed: u64,
    pub layer: i8,
    pub roads: &'a [DetailedRoad],
    pub stamps: &'a [StampPlacement<'a>],
}

impl SurfaceField<'_> {
    pub fn sample(&self, p: PointQ, base: SurfaceBase) -> SurfaceCell {
        let mut cell = SurfaceCell {
            base_y_q: base.y_q,
            height_delta_mm: 0,
            structural_delta_mm: 0,
            cosmetic_delta_mm: 0,
            material: base.material,
            zone: SurfaceZone::Natural,
            coverage: 0,
            flags: if paving(base.material) {
                SurfaceCell::PAVED
            } else {
                0
            },
        };
        let road = self
            .roads
            .iter()
            .filter_map(|r| r.sample(self.seed, p, self.layer, base.moisture))
            .max_by(|a, b| {
                a.protected
                    .cmp(&b.protected)
                    .then_with(|| a.weight.total_cmp(&b.weight))
                    .then_with(|| b.grade.cmp(&a.grade))
                    .then_with(|| a.owner.cmp(&b.owner))
            });
        if base.masks.locked()
            || road.is_some_and(|r| r.protected)
            || matches!(
                base.material,
                Mat::BRIDGE_MASONRY
                    | Mat::WATER_CHANNEL_STONE
                    | Mat::PLINTH_MASONRY
                    | Mat::RETAINING_MASONRY
                    | Mat::TIMBER
                    | Mat::AIR
            )
        {
            cell.zone = if base.masks.bridge {
                SurfaceZone::Bridge
            } else if base.masks.stairs {
                SurfaceZone::Stairs
            } else if let Some(r) = road {
                r.zone
            } else {
                SurfaceZone::Natural
            };
            cell.flags |= SurfaceCell::PROTECTED | SurfaceCell::NO_GRASS;
            return cell;
        }

        let [x, z] = p.to_meters();
        let natural = if paving(base.material) {
            0.
        } else {
            let relief = 100. * noise(self.seed ^ 0xa1, x * 0.8, z * 0.8)
                + 45. * noise(self.seed ^ 0xa2, x * 3., z * 3.);
            // Quantize the underlying field *before* a stamp feather or
            // shoulder is applied, so weight -> 0 recovers exactly this top.
            (relief / 50.).round() * 50.
        };
        let mut structural = natural;
        let mut cosmetic = 0.0_f64;

        if let Some(r) = road {
            cell.flags |= SurfaceCell::ROAD;
            cell.zone = r.zone;
            cell.coverage = (255. * r.weight).round() as u8;
            structural = (1. - r.weight) * natural + r.structural_delta_mm;
            cosmetic = r.weight * r.cosmetic_delta_mm;
            if r.sample_flags & road_sample_flags::GUTTER_GRATE != 0 {
                cell.flags |= SurfaceCell::GUTTER_GRATE;
            }
            if r.sample_flags & road_sample_flags::CURB_EDGE != 0 {
                cell.flags |= SurfaceCell::CURB_STEP;
            }
            if r.sample_flags & road_sample_flags::ZONE_BOUNDARY != 0 {
                cell.flags |= SurfaceCell::ZONE_SEAM;
            }
            // Grading uses COBBLE as a generic roadbed. Explicitly laid tile
            // and dressed ashlar must survive even a trail crossing them.
            if r.weight >= 0.5 && !matches!(base.material, Mat::TILE | Mat::ASHLAR) {
                cell.material = r.material;
                cell.flags &= !SurfaceCell::PAVED;
            }
        }
        if paving(cell.material) {
            cell.flags |= SurfaceCell::PAVED;
        }
        if let Some(hit) = self
            .stamps
            .iter()
            .filter_map(|s| s.sample(self.seed, p, self.layer))
            .max()
        {
            cell.flags |= SurfaceCell::STAMP;
            cell.coverage = hit.weight;
            structural += f64::from(hit.delta_mm.clamp(-MAX_DELTA_MM, MAX_DELTA_MM))
                * f64::from(hit.weight)
                / 255.;
            if hit.weight >= 128 && (cell.flags & SurfaceCell::PAVED == 0 || paving(hit.material)) {
                cell.material = hit.material;
            }
        }
        if paving(cell.material) {
            cell.flags |= SurfaceCell::PAVED;
        }
        if cell.flags & SurfaceCell::PAVED != 0
            || cell.zone.is_hardscape()
            || !matches!(
                cell.material,
                Mat::GRASS_MEADOW | Mat::FOREST_DUFF | Mat::SOIL | Mat::FOLIAGE
            )
            || (road.is_some_and(|r| r.weight == 1.)
                && cell.material != Mat::GRASS_MEADOW
                && cell.zone != SurfaceZone::Greenbelt)
        {
            cell.flags |= SurfaceCell::NO_GRASS;
        }

        let structural_mm = structural
            .round()
            .clamp(-f64::from(MAX_DELTA_MM), f64::from(MAX_DELTA_MM)) as i16;
        let cosmetic_mm = cosmetic.round().clamp(
            -f64::from(MAX_COSMETIC_DELTA_MM),
            f64::from(MAX_COSMETIC_DELTA_MM),
        ) as i16;
        let combined_mm = (i32::from(structural_mm) + i32::from(cosmetic_mm))
            .clamp(-i32::from(MAX_DELTA_MM), i32::from(MAX_DELTA_MM)) as i16;

        cell.structural_delta_mm = structural_mm;
        cell.cosmetic_delta_mm = cosmetic_mm;
        cell.height_delta_mm = combined_mm;
        cell
    }
}

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct SurfacePatch {
    /// Minimum corner of owned columns (excludes the halo).
    pub origin_mm: [i64; 2],
    pub pitch_mm: u16,
    pub base_y_q: Vec<Q>,
    pub height_delta_mm: Vec<i16>,
    pub structural_delta_mm: Vec<i16>,
    pub cosmetic_delta_mm: Vec<i16>,
    pub material_ids: Vec<u16>,
    pub zones: Vec<u8>,
    pub coverage: Vec<u8>,
    pub flags: Vec<u8>,
}

impl SurfacePatch {
    pub fn tile_at(p: PointQ) -> [i64; 2] {
        [
            p.x_q.0.div_euclid(PATCH_SIZE_Q.0),
            p.z_q.0.div_euclid(PATCH_SIZE_Q.0),
        ]
    }

    pub fn from_site(
        tile: [i64; 2],
        field: &SurfaceField<'_>,
        site: &dyn SiteSurface,
        masks: impl Fn(PointQ) -> SurfaceMasks,
    ) -> Result<Self, SiteError> {
        Self::generate(tile, field, |p| {
            let sample = site.sample(p.x_q, p.z_q, SurfaceLayer::Engineered)?;
            let mut base = SurfaceBase::from(sample);
            let mut local = masks(p);
            local.water |= base.masks.water;
            base.masks = local;
            Ok(base)
        })
    }

    pub fn generate(
        tile: [i64; 2],
        field: &SurfaceField<'_>,
        mut sample: impl FnMut(PointQ) -> Result<SurfaceBase, SiteError>,
    ) -> Result<Self, SiteError> {
        let origin = |t: i64| {
            let o = PATCH_SIZE_Q
                .checked_mul(t)
                .ok_or(super::ReliefError::CoordinateOverflow)?;
            if o.checked_sub(MICRO_STEP_Q).is_none()
                || o.checked_add(Q(PATCH_SIZE_Q.0 + MICRO_STEP_Q.0)).is_none()
            {
                return Err(super::ReliefError::CoordinateOverflow);
            }
            Ok(o.0)
        };
        let (ox, oz) = (origin(tile[0])?, origin(tile[1])?);
        let n = PATCH_STRIDE * PATCH_STRIDE;
        let mut out = Self {
            origin_mm: [ox / Q_PER_MM, oz / Q_PER_MM],
            pitch_mm: (MICRO_STEP_Q.0 / Q_PER_MM) as u16,
            base_y_q: Vec::with_capacity(n),
            height_delta_mm: Vec::with_capacity(n),
            structural_delta_mm: Vec::with_capacity(n),
            cosmetic_delta_mm: Vec::with_capacity(n),
            material_ids: Vec::with_capacity(n),
            zones: Vec::with_capacity(n),
            coverage: Vec::with_capacity(n),
            flags: Vec::with_capacity(n),
        };
        for z in -1..=PATCH_SIDE {
            for x in -1..=PATCH_SIDE {
                let center = |k| k * MICRO_STEP_Q.0 + MICRO_STEP_Q.0 / 2;
                let p = PointQ::from_raw(ox + center(x), oz + center(z));
                let c = field.sample(p, sample(p)?);
                out.base_y_q.push(c.base_y_q);
                out.height_delta_mm.push(c.height_delta_mm);
                out.structural_delta_mm.push(c.structural_delta_mm);
                out.cosmetic_delta_mm.push(c.cosmetic_delta_mm);
                out.material_ids.push(c.material.raw());
                out.zones.push(c.zone.as_u8());
                out.coverage.push(c.coverage);
                out.flags.push(c.flags);
            }
        }
        Ok(out)
    }

    /// Local integer cell indices include -1 and 160 for shared neighbour reads.
    pub fn cell(&self, x: i64, z: i64) -> Option<SurfaceCell> {
        if !(-1..=PATCH_SIDE).contains(&x) || !(-1..=PATCH_SIDE).contains(&z) {
            return None;
        }
        let i = (z + 1) as usize * PATCH_STRIDE + (x + 1) as usize;
        Some(SurfaceCell {
            base_y_q: *self.base_y_q.get(i)?,
            height_delta_mm: *self.height_delta_mm.get(i)?,
            structural_delta_mm: *self.structural_delta_mm.get(i)?,
            cosmetic_delta_mm: *self.cosmetic_delta_mm.get(i)?,
            material: Mat(*self.material_ids.get(i)?),
            zone: SurfaceZone::from_u8(*self.zones.get(i)?).unwrap_or(SurfaceZone::Natural),
            coverage: *self.coverage.get(i)?,
            flags: *self.flags.get(i)?,
        })
    }
}
