//! Seat 407A: Order-invariant city grading solver (`grade(plan, terrain) -> HeightBands`),
//! multi-level independent passage spans, retaining walls, bridge navigation clearance,
//! doorstep step-up validation, terrain bandwidth blending, and outer wild reserve exclusion.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::drainage::{
    pilot_drainage_branches, solve_drainage, DrainageBranchSpec, DrainageError, DrainageReport,
    HEAVY_STORM_INTENSITY_MM_HR,
};
use crate::terrain_blend::{blend_surface_weights, BlendBandwidth, SurfaceBlend};

pub const PILOT_CITY_ID: &str = "pilot_port_hydro_megacity";
pub const PILOT_TIER_DATUMS_MM: [i64; 6] = [0, 12_000, 38_000, 78_000, 136_000, 152_000];
pub const AVATAR_MAX_STEP_UP_MM: i64 = 300;
pub const HARBOR_BRIDGE_NAV_CLEAR_MM: i64 = 8_500;
pub const SEA_GATE_ARCH_CLEAR_MM: i64 = 14_000;
pub const WATER_DATUM_MM: i64 = 0;
pub const SEABED_MIN_MM: i64 = -6_000;
pub const MAX_LOCAL_SLOPE_DEG: f64 = 26.57;
pub const MAX_WILD_GROUND_GAP_MM: i64 = 25;

/// Grading validation and solver errors.
#[derive(Debug, Clone, PartialEq, thiserror::Error)]
pub enum GradingError {
    #[error("invalid grading bounds for '{id}': {reason}")]
    InvalidBounds { id: String, reason: String },

    #[error("ramp '{ramp_id}' slope {slope_deg:.2} deg exceeds limit {max_deg:.2} deg")]
    SlopeExceeded {
        ramp_id: String,
        slope_deg: f64,
        max_deg: f64,
    },

    #[error("doorstep cliff at plot '{plot_id}': delta {delta_mm} mm exceeds max step {max_step_mm} mm")]
    DoorstepCliff {
        plot_id: String,
        delta_mm: i64,
        max_step_mm: i64,
    },

    #[error("bridge '{bridge_id}' navigation clearance {clearance_mm} mm is below required {required_mm} mm")]
    BridgeClearanceBlocked {
        bridge_id: String,
        clearance_mm: i64,
        required_mm: i64,
    },

    #[error("multi-level span '{span_id}' ({span_y_mm} mm) collides with lower ground ({lower_y_mm} mm)")]
    UpperCityFlattened {
        span_id: String,
        span_y_mm: i64,
        lower_y_mm: i64,
    },

    #[error("drainage validation failed: {0}")]
    Drainage(#[from] DrainageError),

    #[error("wild spawn '{spawn_id}' intrudes into reserve zone '{reserve_id}'")]
    WildSpawnInsideReserve {
        spawn_id: String,
        reserve_id: String,
    },

    #[error("wild prop '{prop_id}' floats {gap_mm} mm above graded ground")]
    FloatingWildProp { prop_id: String, gap_mm: i64 },
}

/// Axis-aligned 2D rectangle in city-local millimeters.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Rect2i {
    pub x_min_mm: i64,
    pub x_max_mm: i64,
    pub z_min_mm: i64,
    pub z_max_mm: i64,
}

impl Rect2i {
    pub fn is_valid(&self) -> bool {
        self.x_min_mm < self.x_max_mm && self.z_min_mm < self.z_max_mm
    }

    pub fn contains(&self, x_mm: i64, z_mm: i64) -> bool {
        x_mm >= self.x_min_mm
            && x_mm <= self.x_max_mm
            && z_mm >= self.z_min_mm
            && z_mm <= self.z_max_mm
    }

    pub fn expanded(&self, margin_mm: i64) -> Self {
        let m = margin_mm.max(0);
        Self {
            x_min_mm: self.x_min_mm - m,
            x_max_mm: self.x_max_mm + m,
            z_min_mm: self.z_min_mm - m,
            z_max_mm: self.z_max_mm + m,
        }
    }

    pub fn distance_to_point_mm(&self, x_mm: i64, z_mm: i64) -> i64 {
        let dx = if x_mm < self.x_min_mm {
            self.x_min_mm - x_mm
        } else if x_mm > self.x_max_mm {
            x_mm - self.x_max_mm
        } else {
            0
        };
        let dz = if z_mm < self.z_min_mm {
            self.z_min_mm - z_mm
        } else if z_mm > self.z_max_mm {
            z_mm - self.z_max_mm
        } else {
            0
        };
        (((dx as f64) * (dx as f64) + (dz as f64) * (dz as f64)).sqrt()).round() as i64
    }
}

/// Deterministic base terrain elevation field before city grading.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerrainField {
    pub base_y_mm: i64,
    pub slope_z_mm_per_m: f64,
    pub ridge_x_mm_per_m: f64,
    pub seabed_min_mm: i64,
}

impl Default for TerrainField {
    fn default() -> Self {
        Self {
            base_y_mm: 0,
            slope_z_mm_per_m: 110.0,
            ridge_x_mm_per_m: 18.0,
            seabed_min_mm: SEABED_MIN_MM,
        }
    }
}

impl TerrainField {
    /// Samples natural pre-grading terrain elevation in millimeters.
    pub fn sample_height_mm(&self, x_mm: i64, z_mm: i64) -> i64 {
        if z_mm < 240_000 && x_mm.abs() < 360_000 {
            return self.seabed_min_mm;
        }
        let z_m = (z_mm as f64) / 1000.0;
        let x_m = (x_mm.abs() as f64) / 1000.0;
        let h = (self.base_y_mm as f64) + z_m * self.slope_z_mm_per_m + x_m * self.ridge_x_mm_per_m;
        (h.round() as i64).max(self.seabed_min_mm)
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerraceSpec {
    pub id: String,
    pub tier_index: u8,
    pub datum_y_mm: i64,
    pub bounds: Rect2i,
    pub transition_band_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RampSpec {
    pub id: String,
    pub from_tier: u8,
    pub to_tier: u8,
    pub start_xyz_mm: [i64; 3],
    pub end_xyz_mm: [i64; 3],
    pub width_mm: i64,
    pub max_slope_deg: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RetainingWallSpec {
    pub id: String,
    pub bounds: Rect2i,
    pub base_y_mm: i64,
    pub top_y_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BridgeAbutmentSpec {
    pub id: String,
    pub span_bounds: Rect2i,
    pub deck_y_mm: i64,
    pub deck_thickness_mm: i64,
    pub water_y_mm: i64,
    pub min_nav_clearance_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingFoundationSpec {
    pub plot_id: String,
    pub bounds: Rect2i,
    pub floor_y_mm: i64,
    pub doorstep_xz_mm: [i64; 2],
    pub max_step_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MultiLevelSpanSpec {
    pub id: String,
    pub bounds: Rect2i,
    pub floor_y_mm: i64,
    pub clearance_h_mm: i64,
    pub deck_thickness_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ReserveZoneSpec {
    pub id: String,
    pub bounds: Rect2i,
    pub buffer_mm: i64,
}

/// Complete city grading input plan.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CityGradingPlan {
    pub city_id: String,
    pub water_datum_mm: i64,
    pub storm_intensity_mm_hr: f64,
    pub bandwidth: BlendBandwidth,
    pub terraces: Vec<TerraceSpec>,
    pub ramps: Vec<RampSpec>,
    pub retaining_walls: Vec<RetainingWallSpec>,
    pub bridges: Vec<BridgeAbutmentSpec>,
    pub foundations: Vec<BuildingFoundationSpec>,
    pub multi_level_spans: Vec<MultiLevelSpanSpec>,
    pub reserves: Vec<ReserveZoneSpec>,
    pub drainage_branches: Vec<DrainageBranchSpec>,
}

/// Classification of an independent vertical walkable/structural span.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SpanKind {
    Terrain,
    Terrace,
    Ramp,
    BridgeDeck,
    Foundation,
    UpperPass,
}

/// Independent vertical span at a horizontal coordinate (multi-level safe:
/// upper city decks never get flattened down to the lowest terrain plane).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HeightSpan {
    pub span_id: String,
    pub kind: SpanKind,
    pub floor_y_mm: i64,
    pub soffit_y_mm: Option<i64>,
}

/// Verified bridge clearance summary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BridgeClearanceRecord {
    pub bridge_id: String,
    pub deck_y_mm: i64,
    pub soffit_y_mm: i64,
    pub nav_clearance_mm: i64,
    pub required_mm: i64,
}

/// Verified doorstep transition summary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DoorstepCheckRecord {
    pub plot_id: String,
    pub floor_y_mm: i64,
    pub approach_y_mm: i64,
    pub delta_mm: i64,
}

/// Graded height bands output of `grade(plan, terrain) -> HeightBands`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HeightBands {
    pub city_id: String,
    pub water_datum_mm: i64,
    pub bandwidth: BlendBandwidth,
    pub terraces: Vec<TerraceSpec>,
    pub ramps: Vec<RampSpec>,
    pub retaining_walls: Vec<RetainingWallSpec>,
    pub bridges: Vec<BridgeAbutmentSpec>,
    pub bridge_clearances: Vec<BridgeClearanceRecord>,
    pub foundations: Vec<BuildingFoundationSpec>,
    pub doorstep_checks: Vec<DoorstepCheckRecord>,
    pub multi_level_spans: Vec<MultiLevelSpanSpec>,
    pub reserves: Vec<ReserveZoneSpec>,
    pub drainage: DrainageReport,
}

impl HeightBands {
    /// Returns all independent vertical height spans at `(x_mm, z_mm)` sorted low -> high.
    /// Upper-level passages and bridge decks remain independent spans and are NEVER
    /// flattened down to the lowest terrain or harbor plane.
    pub fn sample_spans(&self, terrain: &TerrainField, x_mm: i64, z_mm: i64) -> Vec<HeightSpan> {
        let mut spans: Vec<HeightSpan> = Vec::new();
        let base_ground = self.sample_base_ground_mm(terrain, x_mm, z_mm);
        spans.push(HeightSpan {
            span_id: base_ground.1,
            kind: base_ground.2,
            floor_y_mm: base_ground.0,
            soffit_y_mm: None,
        });

        for br in &self.bridges {
            if br.span_bounds.contains(x_mm, z_mm) {
                spans.push(HeightSpan {
                    span_id: br.id.clone(),
                    kind: SpanKind::BridgeDeck,
                    floor_y_mm: br.deck_y_mm,
                    soffit_y_mm: Some(br.deck_y_mm - br.deck_thickness_mm),
                });
            }
        }

        for upper in &self.multi_level_spans {
            if upper.bounds.contains(x_mm, z_mm) {
                spans.push(HeightSpan {
                    span_id: upper.id.clone(),
                    kind: SpanKind::UpperPass,
                    floor_y_mm: upper.floor_y_mm,
                    soffit_y_mm: Some(upper.floor_y_mm - upper.deck_thickness_mm),
                });
            }
        }

        spans.sort_by(|a, b| a.floor_y_mm.cmp(&b.floor_y_mm).then_with(|| a.span_id.cmp(&b.span_id)));
        spans
    }

    /// Samples the base ground elevation (terrace/ramp/foundation or natural terrain).
    /// Order-invariant because terraces are resolved canonically by `(tier_index, datum_y_mm, id)`.
    pub fn sample_base_ground_mm(
        &self,
        terrain: &TerrainField,
        x_mm: i64,
        z_mm: i64,
    ) -> (i64, String, SpanKind) {
        // 1. Building foundation footprints hold exact flat pad elevation
        for f in &self.foundations {
            if f.bounds.contains(x_mm, z_mm) {
                return (f.floor_y_mm, f.plot_id.clone(), SpanKind::Foundation);
            }
        }
        self.sample_unbuilt_ground_mm(terrain, x_mm, z_mm)
    }

    /// Samples authoritative structural ground with building foundation pads EXCLUDED
    /// (ramps, terraces, then natural terrain). This is the ground M2-07 bearing pads seat on.
    pub fn sample_unbuilt_ground_mm(
        &self,
        terrain: &TerrainField,
        x_mm: i64,
        z_mm: i64,
    ) -> (i64, String, SpanKind) {
        // 2. Active ramps interpolate smoothly between start and end elevations
        if let Some((y_mm, ramp_id)) = sample_ramp_elevation(&self.ramps, x_mm, z_mm) {
            return (y_mm, ramp_id, SpanKind::Ramp);
        }

        // 3. Canonical highest matching terrace (order-invariant: sorted by tier_index desc, id asc)
        let mut best_terrace: Option<&TerraceSpec> = None;
        for t in &self.terraces {
            if t.bounds.contains(x_mm, z_mm) {
                match best_terrace {
                    None => best_terrace = Some(t),
                    Some(prev) => {
                        if t.tier_index > prev.tier_index
                            || (t.tier_index == prev.tier_index && t.datum_y_mm > prev.datum_y_mm)
                            || (t.tier_index == prev.tier_index
                                && t.datum_y_mm == prev.datum_y_mm
                                && t.id < prev.id)
                        {
                            best_terrace = Some(t);
                        }
                    }
                }
            }
        }
        if let Some(t) = best_terrace {
            return (t.datum_y_mm, t.id.clone(), SpanKind::Terrace);
        }

        // 4. Natural terrain outside graded terraces
        (
            terrain.sample_height_mm(x_mm, z_mm),
            "natural_terrain".to_string(),
            SpanKind::Terrain,
        )
    }

    /// Samples bandwidth-blended surface materials at `(x_mm, z_mm)`.
    pub fn sample_surface_blend(
        &self,
        terrain: &TerrainField,
        x_mm: i64,
        z_mm: i64,
    ) -> SurfaceBlend {
        let (elev_mm, _, _) = self.sample_base_ground_mm(terrain, x_mm, z_mm);
        let (ex_mm, _, _) = self.sample_base_ground_mm(terrain, x_mm + 1_000, z_mm);
        let (ez_mm, _, _) = self.sample_base_ground_mm(terrain, x_mm, z_mm + 1_000);
        let dx = (ex_mm - elev_mm) as f64 / 1000.0;
        let dz = (ez_mm - elev_mm) as f64 / 1000.0;
        let slope_deg = (dx * dx + dz * dz).sqrt().atan().to_degrees();

        let dist_terrace = self
            .terraces
            .iter()
            .map(|t| t.bounds.distance_to_point_mm(x_mm, z_mm))
            .min()
            .unwrap_or(100_000);

        let dist_road = self
            .ramps
            .iter()
            .map(|r| point_to_ramp_dist_mm(r, x_mm, z_mm))
            .min()
            .unwrap_or(100_000);

        blend_surface_weights(
            elev_mm,
            slope_deg,
            dist_terrace,
            dist_road,
            self.water_datum_mm,
            &self.bandwidth,
        )
    }

    /// Returns `Ok(())` if an outer wild spawn point avoids all city reserve zones,
    /// or `Err(WildSpawnInsideReserve)` if it intrudes.
    pub fn check_wild_spawn_allowed(
        &self,
        spawn_id: &str,
        x_mm: i64,
        z_mm: i64,
    ) -> Result<(), GradingError> {
        for r in &self.reserves {
            if r.bounds.expanded(r.buffer_mm).contains(x_mm, z_mm) {
                return Err(GradingError::WildSpawnInsideReserve {
                    spawn_id: spawn_id.to_string(),
                    reserve_id: r.id.clone(),
                });
            }
        }
        Ok(())
    }

    /// Verifies that an outer wild grass/prop instance sits flush on the graded
    /// terrain (no floating grass blocks outside the city).
    pub fn validate_wild_prop_grounding(
        &self,
        terrain: &TerrainField,
        prop_id: &str,
        x_mm: i64,
        z_mm: i64,
        prop_base_y_mm: i64,
    ) -> Result<i64, GradingError> {
        self.check_wild_spawn_allowed(prop_id, x_mm, z_mm)?;
        let (ground_y_mm, _, _) = self.sample_base_ground_mm(terrain, x_mm, z_mm);
        let gap_mm = (prop_base_y_mm - ground_y_mm).abs();
        if gap_mm > MAX_WILD_GROUND_GAP_MM {
            return Err(GradingError::FloatingWildProp {
                prop_id: prop_id.to_string(),
                gap_mm,
            });
        }
        Ok(ground_y_mm)
    }
}

fn point_to_ramp_dist_mm(r: &RampSpec, x_mm: i64, z_mm: i64) -> i64 {
    let ax = r.start_xyz_mm[0] as f64;
    let az = r.start_xyz_mm[2] as f64;
    let bx = r.end_xyz_mm[0] as f64;
    let bz = r.end_xyz_mm[2] as f64;
    let px = x_mm as f64;
    let pz = z_mm as f64;
    let abx = bx - ax;
    let abz = bz - az;
    let len_sq = abx * abx + abz * abz;
    let t = if len_sq > f64::EPSILON {
        (((px - ax) * abx + (pz - az) * abz) / len_sq).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let cx = ax + abx * t;
    let cz = az + abz * t;
    let dist = ((px - cx).powi(2) + (pz - cz).powi(2)).sqrt();
    let half_w = (r.width_mm as f64) * 0.5;
    (dist - half_w).max(0.0).round() as i64
}

fn sample_ramp_elevation(ramps: &[RampSpec], x_mm: i64, z_mm: i64) -> Option<(i64, String)> {
    let mut best: Option<(i64, String)> = None;
    for r in ramps {
        let ax = r.start_xyz_mm[0] as f64;
        let az = r.start_xyz_mm[2] as f64;
        let bx = r.end_xyz_mm[0] as f64;
        let bz = r.end_xyz_mm[2] as f64;
        let px = x_mm as f64;
        let pz = z_mm as f64;
        let abx = bx - ax;
        let abz = bz - az;
        let len_sq = abx * abx + abz * abz;
        if len_sq <= f64::EPSILON {
            continue;
        }
        let raw_t = ((px - ax) * abx + (pz - az) * abz) / len_sq;
        if !(0.0..=1.0).contains(&raw_t) {
            continue;
        }
        let cx = ax + abx * raw_t;
        let cz = az + abz * raw_t;
        let perp_dist = ((px - cx).powi(2) + (pz - cz).powi(2)).sqrt();
        if perp_dist <= (r.width_mm as f64) * 0.5 {
            let y_mm = (r.start_xyz_mm[1] as f64
                + (r.end_xyz_mm[1] - r.start_xyz_mm[1]) as f64 * raw_t)
                .round() as i64;
            match &best {
                None => best = Some((y_mm, r.id.clone())),
                Some((prev_y, prev_id)) => {
                    if y_mm > *prev_y || (y_mm == *prev_y && r.id < *prev_id) {
                        best = Some((y_mm, r.id.clone()));
                    }
                }
            }
        }
    }
    best
}

/// Blueprint §3.5 407A primary entry point:
/// `grade(plan, terrain) -> Result<HeightBands, GradingError>`
///
/// Order of grading passes:
/// 1. Canonicalize all inputs so any input permutation yields identical `HeightBands`.
/// 2. Validate ramps (slope limits).
/// 3. Validate terraces & retaining walls.
/// 4. Validate bridge abutments & ship navigation clearance.
/// 5. Validate building foundations & doorstep step-up thresholds (no doorstep cliffs).
/// 6. Validate multi-level spans (upper city never flattened to lowest ground plane).
/// 7. Solve & validate gravity drainage cascade under heavy rain.
pub fn grade(plan: &CityGradingPlan, terrain: &TerrainField) -> Result<HeightBands, GradingError> {
    // Canonicalize input collections by stable keys for strict permutation invariance.
    let mut terraces = plan.terraces.clone();
    terraces.sort_by(|a, b| {
        a.tier_index
            .cmp(&b.tier_index)
            .then_with(|| a.datum_y_mm.cmp(&b.datum_y_mm))
            .then_with(|| a.id.cmp(&b.id))
    });

    let mut ramps = plan.ramps.clone();
    ramps.sort_by(|a, b| a.id.cmp(&b.id));

    let mut retaining_walls = plan.retaining_walls.clone();
    retaining_walls.sort_by(|a, b| a.id.cmp(&b.id));

    let mut bridges = plan.bridges.clone();
    bridges.sort_by(|a, b| a.id.cmp(&b.id));

    let mut foundations = plan.foundations.clone();
    foundations.sort_by(|a, b| a.plot_id.cmp(&b.plot_id));

    let mut multi_level_spans = plan.multi_level_spans.clone();
    multi_level_spans.sort_by(|a, b| a.floor_y_mm.cmp(&b.floor_y_mm).then_with(|| a.id.cmp(&b.id)));

    let mut reserves = plan.reserves.clone();
    reserves.sort_by(|a, b| a.id.cmp(&b.id));

    // Pass 1: Validate ramp geometry & slope bounds
    for r in &ramps {
        let dx = (r.end_xyz_mm[0] - r.start_xyz_mm[0]) as f64;
        let dy = (r.end_xyz_mm[1] - r.start_xyz_mm[1]).abs() as f64;
        let dz = (r.end_xyz_mm[2] - r.start_xyz_mm[2]) as f64;
        let horiz = (dx * dx + dz * dz).sqrt();
        if horiz <= f64::EPSILON {
            return Err(GradingError::InvalidBounds {
                id: r.id.clone(),
                reason: "zero horizontal run".to_string(),
            });
        }
        let slope_deg = (dy / horiz).atan().to_degrees();
        let limit = if r.max_slope_deg > 0.0 {
            r.max_slope_deg
        } else {
            MAX_LOCAL_SLOPE_DEG
        };
        if slope_deg > limit + 1e-6 {
            return Err(GradingError::SlopeExceeded {
                ramp_id: r.id.clone(),
                slope_deg,
                max_deg: limit,
            });
        }
    }

    // Pass 2: Validate terraces & retaining walls
    for t in &terraces {
        if !t.bounds.is_valid() {
            return Err(GradingError::InvalidBounds {
                id: t.id.clone(),
                reason: "terrace bounds inverted or empty".to_string(),
            });
        }
    }
    for w in &retaining_walls {
        if !w.bounds.is_valid() || w.top_y_mm < w.base_y_mm {
            return Err(GradingError::InvalidBounds {
                id: w.id.clone(),
                reason: "retaining wall bounds or heights invalid".to_string(),
            });
        }
    }

    // Pass 3: Validate bridge abutments & ship navigation clearance
    let mut bridge_clearances = Vec::with_capacity(bridges.len());
    for br in &bridges {
        if !br.span_bounds.is_valid() {
            return Err(GradingError::InvalidBounds {
                id: br.id.clone(),
                reason: "bridge span bounds invalid".to_string(),
            });
        }
        let soffit_y_mm = br.deck_y_mm - br.deck_thickness_mm;
        let nav_clearance_mm = soffit_y_mm - br.water_y_mm;
        if nav_clearance_mm < br.min_nav_clearance_mm {
            return Err(GradingError::BridgeClearanceBlocked {
                bridge_id: br.id.clone(),
                clearance_mm: nav_clearance_mm,
                required_mm: br.min_nav_clearance_mm,
            });
        }
        bridge_clearances.push(BridgeClearanceRecord {
            bridge_id: br.id.clone(),
            deck_y_mm: br.deck_y_mm,
            soffit_y_mm,
            nav_clearance_mm,
            required_mm: br.min_nav_clearance_mm,
        });
    }

    // Pass 4: Solve & validate gravity drainage chain under heavy rain
    let storm_mm_hr = if plan.storm_intensity_mm_hr > 0.0 {
        plan.storm_intensity_mm_hr
    } else {
        HEAVY_STORM_INTENSITY_MM_HR
    };
    let drainage = solve_drainage(&plan.drainage_branches, storm_mm_hr)?;

    // Assemble provisional HeightBands for doorstep & multi-level span verification
    let mut bands = HeightBands {
        city_id: plan.city_id.clone(),
        water_datum_mm: plan.water_datum_mm,
        bandwidth: plan.bandwidth.clone(),
        terraces,
        ramps,
        retaining_walls,
        bridges,
        bridge_clearances,
        foundations: Vec::new(),
        doorstep_checks: Vec::new(),
        multi_level_spans: Vec::new(),
        reserves,
        drainage,
    };

    // Pass 5: Validate foundations & doorstep step-up transitions (no doorstep cliff)
    let mut doorstep_checks = Vec::with_capacity(foundations.len());
    for f in &foundations {
        if !f.bounds.is_valid() {
            return Err(GradingError::InvalidBounds {
                id: f.plot_id.clone(),
                reason: "foundation bounds invalid".to_string(),
            });
        }
        let (approach_y_mm, _, _) =
            bands.sample_base_ground_mm(terrain, f.doorstep_xz_mm[0], f.doorstep_xz_mm[1]);
        let delta_mm = (f.floor_y_mm - approach_y_mm).abs();
        let max_step_mm = if f.max_step_mm > 0 {
            f.max_step_mm
        } else {
            AVATAR_MAX_STEP_UP_MM
        };
        if delta_mm > max_step_mm {
            return Err(GradingError::DoorstepCliff {
                plot_id: f.plot_id.clone(),
                delta_mm,
                max_step_mm,
            });
        }
        doorstep_checks.push(DoorstepCheckRecord {
            plot_id: f.plot_id.clone(),
            floor_y_mm: f.floor_y_mm,
            approach_y_mm,
            delta_mm,
        });
    }
    bands.foundations = foundations;
    bands.doorstep_checks = doorstep_checks;

    // Pass 6: Validate multi-level spans (independent vertical spans; upper city never flattened)
    for span in &multi_level_spans {
        if !span.bounds.is_valid() {
            return Err(GradingError::InvalidBounds {
                id: span.id.clone(),
                reason: "multi-level span bounds invalid".to_string(),
            });
        }
        let cx = (span.bounds.x_min_mm + span.bounds.x_max_mm) / 2;
        let cz = (span.bounds.z_min_mm + span.bounds.z_max_mm) / 2;
        let (lower_y_mm, _, _) = bands.sample_base_ground_mm(terrain, cx, cz);
        let soffit_y_mm = span.floor_y_mm - span.deck_thickness_mm;
        if soffit_y_mm < lower_y_mm + span.clearance_h_mm {
            return Err(GradingError::UpperCityFlattened {
                span_id: span.id.clone(),
                span_y_mm: span.floor_y_mm,
                lower_y_mm,
            });
        }
    }
    bands.multi_level_spans = multi_level_spans;

    Ok(bands)
}

/// Builds the canonical pilot port hydro-megacity grading plan grounded directly
/// in `docs/city_bibles/pilot/site_plan_metrics.json` & `406a.json`.
pub fn pilot_city_grading_plan() -> CityGradingPlan {
    let mut tier_bounds: BTreeMap<u8, Rect2i> = BTreeMap::new();
    tier_bounds.insert(
        0,
        Rect2i {
            x_min_mm: -750_000,
            x_max_mm: 550_000,
            z_min_mm: 0,
            z_max_mm: 320_000,
        },
    );
    tier_bounds.insert(
        1,
        Rect2i {
            x_min_mm: -550_000,
            x_max_mm: 550_000,
            z_min_mm: 320_000,
            z_max_mm: 540_000,
        },
    );
    tier_bounds.insert(
        2,
        Rect2i {
            x_min_mm: -500_000,
            x_max_mm: 500_000,
            z_min_mm: 540_000,
            z_max_mm: 800_000,
        },
    );
    tier_bounds.insert(
        3,
        Rect2i {
            x_min_mm: -420_000,
            x_max_mm: 480_000,
            z_min_mm: 800_000,
            z_max_mm: 1_040_000,
        },
    );
    tier_bounds.insert(
        4,
        Rect2i {
            x_min_mm: -260_000,
            x_max_mm: 460_000,
            z_min_mm: 1_040_000,
            z_max_mm: 1_240_000,
        },
    );
    tier_bounds.insert(
        5,
        Rect2i {
            x_min_mm: 240_000,
            x_max_mm: 680_000,
            z_min_mm: 1_120_000,
            z_max_mm: 1_360_000,
        },
    );

    let terraces: Vec<TerraceSpec> = PILOT_TIER_DATUMS_MM
        .iter()
        .enumerate()
        .map(|(idx, &datum_y_mm)| {
            let tier_u8 = idx as u8;
            let bounds = tier_bounds.get(&tier_u8).copied().unwrap_or(Rect2i {
                x_min_mm: -100_000,
                x_max_mm: 100_000,
                z_min_mm: 0,
                z_max_mm: 100_000,
            });
            TerraceSpec {
                id: format!("tier_{idx}"),
                tier_index: tier_u8,
                datum_y_mm,
                bounds,
                transition_band_mm: 6_000,
            }
        })
        .collect();

    CityGradingPlan {
        city_id: PILOT_CITY_ID.to_string(),
        water_datum_mm: WATER_DATUM_MM,
        storm_intensity_mm_hr: HEAVY_STORM_INTENSITY_MM_HR,
        bandwidth: BlendBandwidth::default(),
        terraces,
        ramps: vec![
            RampSpec {
                id: "spine_t1_to_t2".to_string(),
                from_tier: 1,
                to_tier: 2,
                start_xyz_mm: [104_000, 12_000, 496_000],
                end_xyz_mm: [144_000, 38_000, 656_000],
                width_mm: 14_000,
                max_slope_deg: MAX_LOCAL_SLOPE_DEG,
            },
            RampSpec {
                id: "spine_t2_to_t3".to_string(),
                from_tier: 2,
                to_tier: 3,
                start_xyz_mm: [144_000, 38_000, 656_000],
                end_xyz_mm: [216_000, 78_000, 864_000],
                width_mm: 14_000,
                max_slope_deg: MAX_LOCAL_SLOPE_DEG,
            },
            RampSpec {
                id: "spine_t3_to_t4".to_string(),
                from_tier: 3,
                to_tier: 4,
                start_xyz_mm: [216_000, 78_000, 864_000],
                end_xyz_mm: [344_000, 136_000, 1_080_000],
                width_mm: 16_000,
                max_slope_deg: MAX_LOCAL_SLOPE_DEG,
            },
            RampSpec {
                id: "spine_t4_to_t5".to_string(),
                from_tier: 4,
                to_tier: 5,
                start_xyz_mm: [344_000, 136_000, 1_080_000],
                end_xyz_mm: [520_000, 152_000, 1_172_000],
                width_mm: 14_000,
                max_slope_deg: MAX_LOCAL_SLOPE_DEG,
            },
        ],
        retaining_walls: vec![
            RetainingWallSpec {
                id: "wall_t0_t1".to_string(),
                bounds: Rect2i {
                    x_min_mm: -550_000,
                    x_max_mm: 550_000,
                    z_min_mm: 316_000,
                    z_max_mm: 324_000,
                },
                base_y_mm: 0,
                top_y_mm: 12_000,
            },
            RetainingWallSpec {
                id: "wall_t2_t3_inner_rampart".to_string(),
                bounds: Rect2i {
                    x_min_mm: -420_000,
                    x_max_mm: 480_000,
                    z_min_mm: 796_000,
                    z_max_mm: 804_000,
                },
                base_y_mm: 38_000,
                top_y_mm: 78_000,
            },
        ],
        bridges: vec![BridgeAbutmentSpec {
            id: "L05_harbor_bridge".to_string(),
            span_bounds: Rect2i {
                x_min_mm: -140_000,
                x_max_mm: -90_000,
                z_min_mm: 180_000,
                z_max_mm: 316_000,
            },
            deck_y_mm: 12_000,
            deck_thickness_mm: 2_000,
            water_y_mm: WATER_DATUM_MM,
            min_nav_clearance_mm: HARBOR_BRIDGE_NAV_CLEAR_MM,
        }],
        foundations: vec![
            BuildingFoundationSpec {
                plot_id: "L06_customs_arcade".to_string(),
                bounds: Rect2i {
                    x_min_mm: 40_000,
                    x_max_mm: 84_000,
                    z_min_mm: 420_000,
                    z_max_mm: 452_000,
                },
                floor_y_mm: 12_150,
                doorstep_xz_mm: [62_000, 418_000],
                max_step_mm: AVATAR_MAX_STEP_UP_MM,
            },
            BuildingFoundationSpec {
                plot_id: "L17_civic_dome_hall".to_string(),
                bounds: Rect2i {
                    x_min_mm: 280_000,
                    x_max_mm: 320_000,
                    z_min_mm: 1_090_000,
                    z_max_mm: 1_122_000,
                },
                floor_y_mm: 136_200,
                doorstep_xz_mm: [300_000, 1_088_000],
                max_step_mm: AVATAR_MAX_STEP_UP_MM,
            },
        ],
        multi_level_spans: vec![MultiLevelSpanSpec {
            id: "upper_acropolis_overpass".to_string(),
            bounds: Rect2i {
                x_min_mm: 180_000,
                x_max_mm: 260_000,
                z_min_mm: 720_000,
                z_max_mm: 780_000,
            },
            floor_y_mm: 78_000,
            clearance_h_mm: 6_000,
            deck_thickness_mm: 2_000,
        }],
        reserves: vec![ReserveZoneSpec {
            id: "pilot_core_urban_reserve".to_string(),
            bounds: Rect2i {
                x_min_mm: -900_000,
                x_max_mm: 900_000,
                z_min_mm: 0,
                z_max_mm: 1_400_000,
            },
            buffer_mm: 25_000,
        }],
        drainage_branches: pilot_drainage_branches(),
    }
}

// ---------------------------------------------------------------------------
// WP-050-F: Dual-Version v0.5.0 Hillside Micro-Terraced Grading Adapter
// (Preserves 100% of v0.4 legacy `grade(plan, terrain)` path above.)
// ---------------------------------------------------------------------------

use crate::relief::parcels::{
    GradingMaskKind, ParcelMetrics, ParcelSolverConfig, SplitGradingSample,
    compute_parcel_metrics_with_config, sample_split_grading_mask, solve_parcels,
    solve_parcels_with_config,
};
use crate::relief::types::{
    MacroField, ParcelSolution, Q, ReliefError, ReliefSitePlan, StreetGraph, V05_GENERATOR_VERSION,
};

/// Dual-version world grading pipeline selector (Spec Section 7.2).
///
/// Legacy saves missing `generatorVersion >= 5` stay strictly on [`Self::V04Legacy`]
/// (`grade(plan, terrain) -> HeightBands`), while v0.5.0 worlds opt into
/// [`Self::V05Relief`] micro-terraced hillside parcels and localized split masks.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GradingVersion {
    V04Legacy,
    V05Relief,
}

/// Select the authoritative city grading pipeline for a world save's `generator_version`.
#[inline]
pub const fn select_grading_version(generator_version: u32) -> GradingVersion {
    if generator_version >= V05_GENERATOR_VERSION {
        GradingVersion::V05Relief
    } else {
        GradingVersion::V04Legacy
    }
}

/// Validated v0.5.0 hillside micro-terraced parcel grading entry point.
///
/// Validates `plan` against the Section 8 schema contract and runs
/// `relief::parcels::solve_parcels` without disturbing the legacy v0.4 path.
pub fn grade_v05_parcels(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
) -> Result<ParcelSolution, ReliefError> {
    plan.validate()?;
    Ok(solve_parcels(plan, field, roads))
}

/// Validated v0.5.0 hillside parcel grading with explicit solver configuration and metrics.
pub fn grade_v05_parcels_with_metrics(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    config: &ParcelSolverConfig,
) -> Result<(ParcelSolution, ParcelMetrics), ReliefError> {
    plan.validate()?;
    let solution = solve_parcels_with_config(plan, field, roads, config);
    let metrics = compute_parcel_metrics_with_config(plan, field, roads, &solution, config);
    Ok((solution, metrics))
}

/// Sample the v0.5.0 localized split urban grading mask at `(x_m, y_m, z_m)`.
///
/// Returns `(graded_elevation_q, mask_kind)` and never flattens hillsides outside
/// localized parcel footprints and narrow retaining-wall collars (`0.5-3.0 m`).
pub fn sample_v05_graded_ground_q(
    x_m: f64,
    y_m: Option<f64>,
    z_m: f64,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    solution: &ParcelSolution,
) -> Result<(Q, GradingMaskKind), ReliefError> {
    if !x_m.is_finite() || !z_m.is_finite() || y_m.is_some_and(|y| !y.is_finite()) {
        return Err(ReliefError::NonFiniteCoordinate {
            axis: "xz_y".to_string(),
        });
    }
    let sample: SplitGradingSample = sample_split_grading_mask(x_m, y_m, z_m, plan, field, solution);
    Ok((sample.graded_elevation_q, sample.kind))
}


// ---------------------------------------------------------------------------
// M2-07: Structural Bearing Pad Grading for Building Foundations
// (Zero floating corners, zero giant plinths, zero blocked doors.)
// ---------------------------------------------------------------------------

use crate::relief::foundation::bearing_graph::{
    BearingGradingAudit, BearingGradingError, BuildingBearingSolution, BuildingBearingSpec,
    BuildingGradingPolicy, ClearanceKind, ClearanceObstacle, DoorSpec, StructuralGroundField,
    StructuralGroundSample, audit_building_bearing, solve_building_bearing,
};
use crate::relief::site_contract::PointQ;
use crate::relief::street_section::SurfaceZone;
use crate::relief::types::Q_PER_MM;

/// Default door opening width used when a legacy foundation only declares a doorstep (`1.6 m`).
pub const M2_07_DEFAULT_DOOR_WIDTH_MM: i64 = 1_600;

/// [`StructuralGroundField`] adapter over graded [`HeightBands`] with foundation pads excluded.
///
/// Zone mapping: ramps -> `Sidewalk`, terraces -> `Plaza`, natural terrain -> `Natural`.
pub struct HeightBandsStructuralGround<'a> {
    pub bands: &'a HeightBands,
    pub terrain: &'a TerrainField,
}

impl StructuralGroundField for HeightBandsStructuralGround<'_> {
    fn sample_structural(&self, point: PointQ) -> Option<StructuralGroundSample> {
        let x_mm = point.x_q.0.div_euclid(Q_PER_MM);
        let z_mm = point.z_q.0.div_euclid(Q_PER_MM);
        let (y_mm, _, kind) = self.bands.sample_unbuilt_ground_mm(self.terrain, x_mm, z_mm);
        let zone = match kind {
            SpanKind::Ramp => SurfaceZone::Sidewalk,
            SpanKind::Terrace => SurfaceZone::Plaza,
            SpanKind::BridgeDeck => SurfaceZone::Bridge,
            SpanKind::Terrain | SpanKind::Foundation | SpanKind::UpperPass => SurfaceZone::Natural,
        };
        Some(StructuralGroundSample::new(Q(y_mm.checked_mul(Q_PER_MM)?), zone))
    }
}

fn rect_footprint_q(b: &Rect2i) -> Vec<PointQ> {
    vec![
        PointQ::from_raw(b.x_min_mm * Q_PER_MM, b.z_min_mm * Q_PER_MM),
        PointQ::from_raw(b.x_max_mm * Q_PER_MM, b.z_min_mm * Q_PER_MM),
        PointQ::from_raw(b.x_max_mm * Q_PER_MM, b.z_max_mm * Q_PER_MM),
        PointQ::from_raw(b.x_min_mm * Q_PER_MM, b.z_max_mm * Q_PER_MM),
    ]
}

/// Convert a legacy [`BuildingFoundationSpec`] into an M2-07 [`BuildingBearingSpec`].
///
/// The doorstep approach point is projected onto the nearest footprint edge (keeping the
/// full opening on that edge) to obtain the door sill.
pub fn foundation_bearing_spec(f: &BuildingFoundationSpec, door_width_mm: i64) -> BuildingBearingSpec {
    let b = f.bounds;
    let w = door_width_mm.max(1);
    let hw = w / 2;
    let [dx, dz] = f.doorstep_xz_mm;
    let clamp_x = |x: i64| x.clamp(b.x_min_mm + hw, (b.x_max_mm - hw).max(b.x_min_mm + hw));
    let clamp_z = |z: i64| z.clamp(b.z_min_mm + hw, (b.z_max_mm - hw).max(b.z_min_mm + hw));
    let candidates = [
        ((dz - b.z_min_mm).abs(), [clamp_x(dx), b.z_min_mm]),
        ((dz - b.z_max_mm).abs(), [clamp_x(dx), b.z_max_mm]),
        ((dx - b.x_min_mm).abs(), [b.x_min_mm, clamp_z(dz)]),
        ((dx - b.x_max_mm).abs(), [b.x_max_mm, clamp_z(dz)]),
    ];
    let sill = candidates
        .iter()
        .min_by_key(|(d, _)| *d)
        .map(|(_, p)| *p)
        .unwrap_or([b.x_min_mm, b.z_min_mm]);
    BuildingBearingSpec::single(
        f.plot_id.clone(),
        rect_footprint_q(&b),
        vec![DoorSpec::new(
            format!("{}#door", f.plot_id),
            0,
            PointQ::from_raw(sill[0] * Q_PER_MM, sill[1] * Q_PER_MM),
            Q(w * Q_PER_MM),
        )],
    )
}

/// Foundation rejected by the M2-07 bearing solver.
#[derive(Debug, Clone, PartialEq)]
pub struct FoundationRejection {
    pub plot_id: String,
    pub error: BearingGradingError,
}

/// Result of [`grade_foundation_bearing`].
#[derive(Debug, Clone, PartialEq)]
pub struct FoundationBearingGrading {
    pub solutions: Vec<BuildingBearingSolution>,
    pub audits: Vec<BearingGradingAudit>,
    /// Accepted foundations with `floor_y_mm` re-seated on the solved structural pad.
    pub graded_foundations: Vec<BuildingFoundationSpec>,
    pub rejected: Vec<FoundationRejection>,
    pub floating_corner_count: usize,
    pub blocked_door_count: usize,
    pub overlap_count: usize,
}

/// M2-07 pass: solve every foundation pad against structural `HeightBands` ground (never a
/// cosmetic relief layer), treating neighbouring foundations as clearance obstacles.
pub fn grade_foundation_bearing(
    bands: &HeightBands,
    terrain: &TerrainField,
    extra_obstacles: &[ClearanceObstacle],
    policy: &BuildingGradingPolicy,
) -> FoundationBearingGrading {
    let ground = HeightBandsStructuralGround { bands, terrain };
    let mut foundations = bands.foundations.clone();
    foundations.sort_by(|a, b| a.plot_id.cmp(&b.plot_id));
    let mut out = FoundationBearingGrading {
        solutions: Vec::new(),
        audits: Vec::new(),
        graded_foundations: Vec::new(),
        rejected: Vec::new(),
        floating_corner_count: 0,
        blocked_door_count: 0,
        overlap_count: 0,
    };
    for f in &foundations {
        if !f.bounds.is_valid() {
            out.rejected.push(FoundationRejection {
                plot_id: f.plot_id.clone(),
                error: BearingGradingError::InvalidSpec {
                    id: f.plot_id.clone(),
                    reason: "foundation bounds invalid".to_string(),
                },
            });
            continue;
        }
        let mut obstacles: Vec<ClearanceObstacle> = extra_obstacles.to_vec();
        for other in foundations.iter().filter(|o| o.plot_id != f.plot_id && o.bounds.is_valid()) {
            obstacles.push(ClearanceObstacle {
                obstacle_id: other.plot_id.clone(),
                kind: ClearanceKind::Building,
                polygon: rect_footprint_q(&other.bounds),
                height_q: Q(6_000),
            });
        }
        let spec = foundation_bearing_spec(f, M2_07_DEFAULT_DOOR_WIDTH_MM);
        match solve_building_bearing(&spec, &ground, &obstacles, policy) {
            Ok(sol) => {
                let audit = audit_building_bearing(&sol, &ground, &obstacles, policy);
                out.floating_corner_count += audit.floating_corners.len();
                out.blocked_door_count += audit.blocked_doors.len();
                out.overlap_count += audit.overlaps.len();
                let mut graded = f.clone();
                graded.floor_y_mm = sol.pad_y_q.0.div_euclid(Q_PER_MM);
                if let Some(door) = sol.doors.first() {
                    graded.doorstep_xz_mm = [
                        door.street_ref_xz.x_q.0.div_euclid(Q_PER_MM),
                        door.street_ref_xz.z_q.0.div_euclid(Q_PER_MM),
                    ];
                }
                out.graded_foundations.push(graded);
                out.solutions.push(sol);
                out.audits.push(audit);
            }
            Err(error) => out.rejected.push(FoundationRejection {
                plot_id: f.plot_id.clone(),
                error,
            }),
        }
    }
    out
}

#[cfg(test)]
mod m2_07_tests {
    use super::*;

    fn foundation(doorstep: [i64; 2]) -> BuildingFoundationSpec {
        BuildingFoundationSpec {
            plot_id: "plot_t".to_string(),
            bounds: Rect2i { x_min_mm: 0, x_max_mm: 8_000, z_min_mm: 0, z_max_mm: 6_000 },
            floor_y_mm: 0,
            doorstep_xz_mm: doorstep,
            max_step_mm: 180,
        }
    }

    #[test]
    fn city_grading_projects_doorstep_onto_nearest_footprint_edge() {
        let spec = foundation_bearing_spec(&foundation([4_000, -900]), M2_07_DEFAULT_DOOR_WIDTH_MM);
        assert_eq!(spec.footprints[0].len(), 4);
        assert_eq!(spec.doors[0].sill_xz, PointQ::from_raw(4_000 * Q_PER_MM, 0));
        let spec = foundation_bearing_spec(&foundation([8_600, 3_000]), M2_07_DEFAULT_DOOR_WIDTH_MM);
        assert_eq!(spec.doors[0].sill_xz, PointQ::from_raw(8_000 * Q_PER_MM, 3_000 * Q_PER_MM));
        // Doorstep near a corner snaps to the nearer edge and keeps the full opening on it.
        let spec = foundation_bearing_spec(&foundation([8_600, 100]), M2_07_DEFAULT_DOOR_WIDTH_MM);
        assert_eq!(spec.doors[0].sill_xz, PointQ::from_raw(7_200 * Q_PER_MM, 0));
    }

    #[test]
    fn city_grading_pilot_foundations_have_zero_bearing_defects() {
        let plan = pilot_city_grading_plan();
        let terrain = TerrainField::default();
        let bands = grade(&plan, &terrain).expect("pilot plan grades");
        let result = grade_foundation_bearing(&bands, &terrain, &[], &BuildingGradingPolicy::default());
        assert_eq!(result.floating_corner_count + result.blocked_door_count + result.overlap_count, 0);
        assert!(!result.solutions.is_empty());
        for (sol, graded) in result.solutions.iter().zip(&result.graded_foundations) {
            assert_eq!(sol.building_id, graded.plot_id);
            assert_eq!(graded.floor_y_mm, sol.pad_y_q.0.div_euclid(Q_PER_MM));
        }
    }
}
