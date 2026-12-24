//! Physical road detail in continuous centreline `(s_mm, d_mm)` coordinates.
//!
//! The grading solver owns the underlying elevation. Cross-section structural offsets
//! (parabolic crown, gutters, curbs, sidewalks, wheel ruts, shoulder banks) are evaluated
//! relative to it by [`super::street_section`], with zero per-stone 50/50 coin-flip camo hashes.

use serde::{Deserialize, Serialize};

use super::columns::{quintic_smoothstep, RoadSection};
use super::habitat::{hash_cell, u64_to_unit_f64};
use super::micro_surface::MAX_DELTA_MM;
use super::street_section::{
    evaluate_cross_section, RoadSurfaceSample, StreetCrossSectionProfile, SurfaceZone,
    MAX_COSMETIC_DETAIL_MM,
};
use super::{PointQ, ReliefMaterialId as Mat, SiteError, StreetKind, Q};

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RoadGrade {
    Ceremonial,
    Commercial,
    Residential,
    Post,
    Rural,
    Trail,
}

impl RoadGrade {
    /// Numeric grade ID for vertex ABI packing (`CUSTOM2.w`).
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Ceremonial => 0,
            Self::Commercial => 1,
            Self::Residential => 2,
            Self::Post => 3,
            Self::Rural => 4,
            Self::Trail => 5,
        }
    }
}

/// Smooth, zero-mean world noise, sampled independently of tile order/LOD.
pub(super) fn noise(seed: u64, x: f64, z: f64) -> f64 {
    let (ix, iz) = (x.floor() as i64, z.floor() as i64);
    let (u, v) = (
        quintic_smoothstep(x - x.floor()),
        quintic_smoothstep(z - z.floor()),
    );
    let row = |j| {
        let a = u64_to_unit_f64(hash_cell(seed, 0, ix, j, 0));
        let b = u64_to_unit_f64(hash_cell(seed, 0, ix + 1, j, 0));
        a + u * (b - a)
    };
    let a = row(iz);
    2. * (a + v * (row(iz + 1) - a)) - 1.
}

#[derive(Debug, Clone)]
struct Segment {
    start: [f64; 2],
    end: [f64; 2],
    axis: [f64; 2],
    length: f64,
    station: f64,
    start_y_q: Q,
    end_y_q: Q,
}

/// Continuous projection of a world XZ point onto a polyline road centerline.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PolylineProjection {
    /// Cumulative arc length from start of centerline in meters.
    pub s_m: f64,
    /// Signed transverse offset from centerline in meters (`+` right/starboard, `-` left/port).
    pub d_m: f64,
    /// Linearly interpolated graded centerline elevation in fixed-point `Q`.
    pub base_height_q: Q,
    /// Closest centerline segment index.
    pub segment_index: usize,
}

/// Precompute tangent, elevation interpolation, and chainage once per segment, never per sample.
#[derive(Debug, Clone)]
pub struct DetailedRoad {
    segments: Vec<Segment>,
    total_length_m: f64,
    owner: u64,
    profile: StreetCrossSectionProfile,
    kind: StreetKind,
    traffic: f64,
    protected: bool,
    layer: i8,
    explicit_crossings: Vec<(f64, f64)>,
}

#[derive(Debug, Clone, Copy)]
pub(super) struct RoadDetail {
    pub weight: f64,
    pub structural_delta_mm: f64,
    pub cosmetic_delta_mm: f64,
    pub material: Mat,
    pub zone: SurfaceZone,
    pub kit_primary: u16,
    pub kit_secondary: u16,
    pub blend: u8,
    pub sample_flags: u16,
    pub protected: bool,
    pub grade: RoadGrade,
    pub owner: u64,
    pub s_mm: i64,
    pub d_mm: i32,
    pub base_height_q: Q,
}

impl RoadDetail {
    pub(super) fn into_surface_sample(self) -> RoadSurfaceSample {
        let structural_delta_mm = self
            .structural_delta_mm
            .round()
            .clamp(-f64::from(MAX_DELTA_MM), f64::from(MAX_DELTA_MM))
            as i16;
        let cosmetic_delta_mm = self.cosmetic_delta_mm.round().clamp(
            -f64::from(MAX_COSMETIC_DETAIL_MM),
            f64::from(MAX_COSMETIC_DETAIL_MM),
        ) as i16;
        let relief_mm = (i32::from(structural_delta_mm) + i32::from(cosmetic_delta_mm))
            .clamp(-i32::from(MAX_DELTA_MM), i32::from(MAX_DELTA_MM))
            as i16;
        RoadSurfaceSample {
            s_mm: self.s_mm,
            d_mm: self.d_mm,
            zone: self.zone,
            grade: self.grade,
            base_height_q: self.base_height_q,
            structural_delta_mm,
            cosmetic_delta_mm,
            relief_mm,
            kit_primary: self.kit_primary,
            kit_secondary: self.kit_secondary,
            blend: self.blend,
            flags: self.sample_flags,
        }
    }
}

impl DetailedRoad {
    /// Traffic is a normalized byte, from unused to heavily travelled.
    pub fn new(section: &RoadSection, grade: RoadGrade, traffic: u8) -> Result<Self, SiteError> {
        let profile = StreetCrossSectionProfile::from_section(section, grade);
        Self::with_profile(section, profile, traffic)
    }

    /// Construct a `DetailedRoad` with an explicit architectural [`StreetCrossSectionProfile`].
    pub fn with_profile(
        section: &RoadSection,
        profile: StreetCrossSectionProfile,
        traffic: u8,
    ) -> Result<Self, SiteError> {
        section.validate()?;
        let mut station = 0.;
        let mut segments = Vec::with_capacity(section.centerline.len() - 1);
        for pair in section.centerline.windows(2) {
            let start = pair[0].xz().to_meters();
            let end = pair[1].xz().to_meters();
            let (dx, dz) = (end[0] - start[0], end[1] - start[1]);
            let length = dx.hypot(dz);
            if length <= 0. {
                return Err(SiteError::OutOfBounds {
                    field: section.id.clone(),
                    reason: "zero length road segment in XZ".into(),
                });
            }
            segments.push(Segment {
                start,
                end,
                axis: [dx / length, dz / length],
                length,
                station,
                start_y_q: pair[0].y_q,
                end_y_q: pair[1].y_q,
            });
            station += length;
        }
        Ok(Self {
            segments,
            total_length_m: station,
            owner: section.effective_owner_id(),
            profile,
            kind: section.kind,
            traffic: f64::from(traffic) / 255.,
            protected: section.is_elevated_deck() || section.kind == StreetKind::StairStreet,
            layer: section.layer,
            explicit_crossings: Vec::new(),
        })
    }

    /// Attach explicit pedestrian crossing station intervals `(s_start_m, s_end_m)`.
    pub fn with_crossings(mut self, crossings: Vec<(f64, f64)>) -> Self {
        self.explicit_crossings = crossings;
        self
    }

    #[inline]
    pub fn profile(&self) -> &StreetCrossSectionProfile {
        &self.profile
    }

    #[inline]
    pub fn grade(&self) -> RoadGrade {
        self.profile.grade
    }

    #[inline]
    pub fn layer(&self) -> i8 {
        self.layer
    }

    #[inline]
    pub fn owner(&self) -> u64 {
        self.owner
    }

    #[inline]
    pub fn total_half_width_m(&self) -> f64 {
        self.profile.total_half_width_m()
    }

    #[inline]
    pub fn total_length_m(&self) -> f64 {
        self.total_length_m
    }

    /// Project a world point onto this road's polyline with mitered vertex sign continuity.
    pub fn project_xz(&self, p: PointQ) -> Option<PolylineProjection> {
        if self.segments.is_empty() {
            return None;
        }
        let [x, z] = p.to_meters();
        let mut best_dist = f64::INFINITY;
        let mut best_idx = 0usize;
        let mut best_along = 0.0_f64;

        for (idx, segment) in self.segments.iter().enumerate() {
            let [tx, tz] = segment.axis;
            let (dx, dz) = (x - segment.start[0], z - segment.start[1]);
            let along = (tx * dx + tz * dz).clamp(0.0, segment.length);
            let r = (dx - along * tx).hypot(dz - along * tz);
            if r < best_dist {
                best_dist = r;
                best_idx = idx;
                best_along = along;
            }
        }

        let seg = &self.segments[best_idx];
        let s_m = seg.station + best_along;

        // Compute consistent signed transverse distance across shared polyline bends using
        // the miter/bisector tangent whenever the projection lands on an interior vertex.
        let cross = if best_along <= 1e-6 && best_idx > 0 {
            let prev = &self.segments[best_idx - 1];
            let bx = prev.axis[0] + seg.axis[0];
            let bz = prev.axis[1] + seg.axis[1];
            let blen = bx.hypot(bz);
            let [tx, tz] = if blen > 1e-9 {
                [bx / blen, bz / blen]
            } else {
                seg.axis
            };
            tx * (z - seg.start[1]) - tz * (x - seg.start[0])
        } else if (seg.length - best_along) <= 1e-6 && best_idx + 1 < self.segments.len() {
            let next = &self.segments[best_idx + 1];
            let bx = seg.axis[0] + next.axis[0];
            let bz = seg.axis[1] + next.axis[1];
            let blen = bx.hypot(bz);
            let [tx, tz] = if blen > 1e-9 {
                [bx / blen, bz / blen]
            } else {
                seg.axis
            };
            tx * (z - seg.end[1]) - tz * (x - seg.end[0])
        } else {
            let [tx, tz] = seg.axis;
            tx * (z - seg.start[1]) - tz * (x - seg.start[0])
        };

        let d_m = if best_dist <= 1e-12 {
            0.0
        } else {
            best_dist.copysign(cross)
        };

        let frac = (best_along / seg.length).clamp(0.0, 1.0);
        let dy_q = (seg.end_y_q.0 - seg.start_y_q.0) as f64;
        let base_height_q = Q(seg.start_y_q.0 + (dy_q * frac).round() as i64);

        Some(PolylineProjection {
            s_m,
            d_m,
            base_height_q,
            segment_index: best_idx,
        })
    }

    /// Sample the full [`RoadSurfaceSample`] contract directly on this road.
    pub fn sample_surface(
        &self,
        seed: u64,
        p: PointQ,
        layer: i8,
        moisture: u8,
    ) -> Option<RoadSurfaceSample> {
        self.sample(seed, p, layer, moisture)
            .map(RoadDetail::into_surface_sample)
    }

    pub(super) fn sample(
        &self,
        seed: u64,
        p: PointQ,
        layer: i8,
        moisture: u8,
    ) -> Option<RoadDetail> {
        if layer != self.layer {
            return None;
        }
        let proj = self.project_xz(p)?;
        if proj.d_m.abs() > self.profile.total_half_width_m() {
            return None;
        }
        let key = seed ^ self.owner;
        let eval = evaluate_cross_section(
            &self.profile,
            self.kind,
            self.protected,
            self.traffic,
            moisture,
            key,
            proj.s_m,
            proj.d_m,
            &self.explicit_crossings,
        )?;
        let s_mm = (proj.s_m * 1000.0).round() as i64;
        let d_mm = (proj.d_m * 1000.0)
            .round()
            .clamp(f64::from(i32::MIN), f64::from(i32::MAX)) as i32;
        Some(RoadDetail {
            weight: eval.weight,
            structural_delta_mm: eval.structural_delta_mm,
            cosmetic_delta_mm: eval.cosmetic_delta_mm,
            material: eval.material,
            zone: eval.zone,
            kit_primary: eval.kit_primary,
            kit_secondary: eval.kit_secondary,
            blend: eval.blend,
            sample_flags: eval.flags,
            protected: eval.protected,
            grade: self.profile.grade,
            owner: self.owner,
            s_mm,
            d_mm,
            base_height_q: proj.base_height_q,
        })
    }
}
