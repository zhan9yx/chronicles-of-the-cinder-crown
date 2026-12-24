//! Physical road detail in centreline coordinates. The grading solver owns the
//! underlying elevation. These offsets are relative to it, even on a slope.

use super::columns::{quintic_smoothstep, RoadSection};
use super::habitat::{hash_cell, u64_to_unit_f64};
use super::{PointQ, ReliefMaterialId as Mat, SiteError, StreetKind};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RoadGrade {
    Ceremonial,
    Commercial,
    Residential,
    Post,
    Rural,
    Trail,
}

#[derive(Debug, Clone, Copy)]
struct Profile {
    paving: f64,
    rut_mm: f64,
    sigma_m: f64,
    shoulder_mm: f64,
    erosion_m: f64,
}

impl RoadGrade {
    fn profile(self) -> Profile {
        let (paving, rut_mm, sigma_m, shoulder_mm, erosion_m) = match self {
            Self::Ceremonial => (0.98, 3., 0.08, 50., 0.02),
            Self::Commercial => (0.88, 22., 0.10, 85., 0.08),
            Self::Residential => (0.63, 38., 0.11, 140., 0.16),
            Self::Post => (0.48, 72., 0.13, 210., 0.25),
            Self::Rural => (0.28, 80., 0.16, 260., 0.32),
            Self::Trail => (0.06, 12., 0.09, 300., 0.40),
        };
        Profile {
            paving,
            rut_mm,
            sigma_m,
            shoulder_mm,
            erosion_m,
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
    axis: [f64; 2],
    length: f64,
    station: f64,
}

/// Precompute tangent and chainage once per segment, never per sample.
#[derive(Debug, Clone)]
pub struct DetailedRoad {
    segments: Vec<Segment>,
    owner: u64,
    half_width: f64,
    shoulder: f64,
    grade: RoadGrade,
    traffic: f64,
    protected: bool,
    layer: i8,
}

#[derive(Debug, Clone, Copy)]
pub(super) struct RoadDetail {
    pub weight: f64,
    pub delta_mm: f64,
    pub material: Mat,
    pub protected: bool,
    pub grade: RoadGrade,
    pub owner: u64,
}

impl DetailedRoad {
    /// Traffic is a normalized byte, from unused to heavily travelled.
    pub fn new(section: &RoadSection, grade: RoadGrade, traffic: u8) -> Result<Self, SiteError> {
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
                axis: [dx / length, dz / length],
                length,
                station,
            });
            station += length;
        }
        Ok(Self {
            segments,
            owner: section.effective_owner_id(),
            half_width: section.width_q.to_meters() * 0.5,
            shoulder: section.transition_width_q.to_meters().min(2.),
            grade,
            traffic: f64::from(traffic) / 255.,
            protected: section.is_elevated_deck() || section.kind == StreetKind::StairStreet,
            layer: section.layer,
        })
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
        let [x, z] = p.to_meters();
        let profile = self.grade.profile();
        let mut distance = f64::INFINITY;
        let mut s = 0.;
        let mut d = 0.;
        for segment in &self.segments {
            let [tx, tz] = segment.axis;
            let (dx, dz) = (x - segment.start[0], z - segment.start[1]);
            let along = (tx * dx + tz * dz).clamp(0., segment.length);
            let r = (dx - along * tx).hypot(dz - along * tz);
            if r < distance {
                distance = r;
                s = segment.station + along;
                d = r.copysign(tx * dz - tz * dx);
            }
        }
        if distance > self.half_width + self.shoulder + profile.erosion_m {
            return None;
        }
        if self.protected {
            return (distance <= self.half_width).then_some(RoadDetail {
                protected: true,
                delta_mm: 0.,
                material: Mat::COBBLE,
                weight: 1.,
                grade: self.grade,
                owner: self.owner,
            });
        }
        let key = seed ^ self.owner;
        let edge = self.half_width
            + profile.erosion_m.min(self.half_width * 0.3) * noise(key, s * 0.7, d.signum());
        let excursion = distance - edge;
        if excursion > 0. && excursion >= self.shoulder {
            return None;
        }
        let (weight, delta_mm, material) = if excursion > 0. {
            let t = excursion / self.shoulder;
            let w = 1. - quintic_smoothstep(t);
            let rise =
                (0.55 + 0.32 * noise(key ^ 1, s * 0.82, d) + 0.13 * noise(key ^ 2, s * 4., d * 4.))
                    * profile.shoulder_mm;
            let mat = if noise(key ^ 3, s * 3., d * 4.) > 0.28 {
                Mat::SCREE
            } else {
                Mat::SOIL
            };
            (w, 4. * t * (1. - t) * rise, mat)
        } else {
            // Pair of Gaussian wheel troughs. Wheel spacing narrows on a path.
            let b = 0.70_f64.min(self.half_width * 0.53);
            let sigma = profile.sigma_m.min(b * 0.5);
            let track = |offset: f64| (-0.5 * ((d - offset) / sigma).powi(2)).exp();
            let amplitude = profile.rut_mm
                * self.traffic
                * (0.65 + 0.35 * f64::from(moisture) / 255.)
                * (0.85 + 0.15 * noise(key ^ 4, s * 0.5, 0.));
            let ruts = -amplitude * (track(b) + track(-b)).min(1.);
            // Stagger courses in road space, so erosion removes whole stones,
            // not isolated 5 cm pixels or a world-axis-aligned checkerboard.
            let row = (d / 0.25).floor() as i64;
            let col = (s / 0.45 + 0.5 * (row & 1) as f64).floor() as i64;
            let intact = u64_to_unit_f64(hash_cell(key, 5, col, row, 0)) < profile.paving;
            let stone = if self.grade == RoadGrade::Ceremonial {
                Mat::ASHLAR
            } else {
                Mat::COBBLE
            };
            let material = if intact {
                stone
            } else if self.grade >= RoadGrade::Rural && d.abs() < 0.23 * b {
                Mat::GRASS_MEADOW
            } else if noise(key ^ 6, s * 3., d * 4.) > 0.45 {
                Mat::SCREE
            } else if self.grade == RoadGrade::Trail {
                Mat::FOREST_DUFF
            } else {
                Mat::SOIL
            };
            let wear = if intact {
                -5. * u64_to_unit_f64(hash_cell(key, 7, col, row, 0))
            } else {
                -8. + 12. * noise(key ^ 8, s * 2., d * 3.)
            };
            (1., ruts + wear, material)
        };
        Some(RoadDetail {
            weight,
            delta_mm,
            material,
            protected: false,
            grade: self.grade,
            owner: self.owner,
        })
    }
}
