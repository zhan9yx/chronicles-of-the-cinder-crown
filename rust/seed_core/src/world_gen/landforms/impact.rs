use std::f64::consts::PI;

use super::field::{
    encode_strata, feature_bit, quantize_u8, LandformSurface, LITHOLOGY_ALLUVIUM,
    LITHOLOGY_IMPACT_BRECCIA, LITHOLOGY_IMPACT_EJECTA, LITHOLOGY_SCREE,
    ZONE_ACTIVE_THERMAL_OR_RAY, ZONE_CENTRAL_REBOUND_OR_DOME, ZONE_EROSION_GULLY,
    ZONE_INNER_BASIN, ZONE_INNER_WALL, ZONE_PIEDMONT_TRANSITION, ZONE_STRATIFIED_FLANK,
    ZONE_TALUS_EJECTA_APRON, ZONE_THICK_RIM_CREST,
};
use super::{
    random_between, smootherstep, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU,
};
use crate::relief::Q;

const MAX_RAYS: usize = 13;
const WAVE_OCTAVES: usize = 3;

#[derive(Debug, Clone)]
pub(super) struct Impact {
    oval: f64,
    /// Normalized rim centerline radius in landform-radius units (`0.48..0.58`).
    rim_radius: f64,
    /// Thick uplifted rim crest width in landform-radius units (`0.068..0.114` => `3.4%..5.7%` of diameter).
    rim_crest_width: f64,
    floor_depth: f64,
    rim_height: f64,
    /// Number of terraced inner slump rings (`2..=4`).
    slump_rings: u8,
    slump_terrace_strength: f64,
    /// Central rebound peak height as a fraction of floor depth (`0.26..0.48`).
    central_peak_ratio: f64,
    central_peak_radius: f64,
    central_peak_offset: [f64; 2],
    strata_step_m: f64,
    rim_harmonics: [f64; 3],
    wave_cos: [f64; WAVE_OCTAVES],
    wave_sin: [f64; WAVE_OCTAVES],
    wave_phase: [f64; WAVE_OCTAVES],
    ray_count: usize,
    ray_angles: [f64; MAX_RAYS],
    ray_widths: [f64; MAX_RAYS],
    ray_strengths: [f64; MAX_RAYS],
    ray_lengths: [f64; MAX_RAYS],
}

struct ImpactEval {
    column: FormColumn,
    height_radii: f64,
    bed_offset: f64,
    zone_mask: u32,
    in_floor: f64,
    in_central_peak: f64,
    in_slump_wall: f64,
    in_rim_crest: f64,
    in_ejecta_blanket: f64,
    in_outer_transition: f64,
    ray_intensity: f64,
    slump_scarp: f64,
    approx_slope: f64,
}

impl Impact {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let mut wave_cos = [0.0; WAVE_OCTAVES];
        let mut wave_sin = [0.0; WAVE_OCTAVES];
        let mut wave_phase = [0.0; WAVE_OCTAVES];
        let mut wave_angle = random_between(rng, 0.0, TAU);
        for i in 0..WAVE_OCTAVES {
            let (s, c) = wave_angle.sin_cos();
            wave_cos[i] = c;
            wave_sin[i] = s;
            wave_phase[i] = random_between(rng, 0.0, TAU);
            wave_angle += 2.399_963_229_728_653 + random_between(rng, -0.2, 0.2);
        }

        let ray_count = 7 + (rng.next_u64() as usize % (MAX_RAYS - 7 + 1));
        let mut ray_angles = [0.0; MAX_RAYS];
        let mut ray_widths = [0.0; MAX_RAYS];
        let mut ray_strengths = [0.0; MAX_RAYS];
        let mut ray_lengths = [0.0; MAX_RAYS];
        let ray_origin = random_between(rng, 0.0, TAU);
        let ray_step = TAU / (ray_count as f64);
        for i in 0..ray_count {
            let jitter = random_between(rng, -0.36, 0.36) * ray_step;
            ray_angles[i] = wrap_angle(ray_origin + (i as f64) * ray_step + jitter);
            ray_widths[i] = random_between(rng, 0.048, 0.092);
            ray_strengths[i] = random_between(rng, 0.58, 1.0);
            ray_lengths[i] = random_between(rng, 1.56, 1.88);
        }

        Self {
            oval: random_between(rng, 0.84, 0.98),
            rim_radius: random_between(rng, 0.48, 0.57),
            rim_crest_width: random_between(rng, 0.068, 0.114),
            floor_depth: random_between(rng, 0.18, 0.28),
            rim_height: random_between(rng, 0.092, 0.148),
            slump_rings: 2 + (rng.next_u64() as u8 % 3),
            slump_terrace_strength: random_between(rng, 0.55, 0.85),
            central_peak_ratio: random_between(rng, 0.28, 0.48),
            central_peak_radius: random_between(rng, 0.20, 0.29),
            central_peak_offset: [
                random_between(rng, -0.025, 0.025),
                random_between(rng, -0.025, 0.025),
            ],
            strata_step_m: random_between(rng, 2.5, 4.2),
            rim_harmonics: [
                random_between(rng, 0.0, TAU),
                random_between(rng, 0.0, TAU),
                random_between(rng, 0.0, TAU),
            ],
            wave_cos,
            wave_sin,
            wave_phase,
            ray_count,
            ray_angles,
            ray_widths,
            ray_strengths,
            ray_lengths,
        }
    }

    fn fbm2(&self, x: f64, z: f64) -> f64 {
        const FREQS: [f64; WAVE_OCTAVES] = [1.0, 2.07, 4.31];
        const AMPS: [f64; WAVE_OCTAVES] = [0.55, 0.30, 0.15];
        let mut sum = 0.0;
        for i in 0..WAVE_OCTAVES {
            let proj = (x * self.wave_cos[i] + z * self.wave_sin[i]) * FREQS[i];
            let cross = (-x * self.wave_sin[i] + z * self.wave_cos[i]) * (FREQS[i] * 0.67);
            sum += AMPS[i] * (proj + self.wave_phase[i]).sin() * (cross - self.wave_phase[i] * 0.6).cos();
        }
        sum
    }

    fn evaluate(&self, p: Point, features: &[LandformFeature]) -> ImpactEval {
        use LandformFeature::{CraterFloor, Ejecta, RaisedRim};
        let has_floor = features.contains(&CraterFloor);
        let has_rim = features.contains(&RaisedRim);
        let has_ejecta = features.contains(&Ejecta);

        let ex = p.x;
        let ez = p.z / self.oval;
        let distance = ex.hypot(ez);
        // Smoothly damp azimuthal terms to 0 at center so the origin is C1-continuous.
        let origin_damp = smoothstep(0.0, 0.07, distance);
        let azimuth = ez.atan2(ex);

        let rim_wobble = 0.042 * (3.0 * azimuth + self.rim_harmonics[0]).sin()
            + 0.024 * (5.0 * azimuth + self.rim_harmonics[1]).cos()
            + 0.015 * (8.0 * azimuth + self.rim_harmonics[2]).sin();
        let effective_rim_r = self.rim_radius * (1.0 + origin_damp * rim_wobble);

        // Normalized radial coordinate relative to rim centerline (`r = 1.0` at rim crest center).
        let r = distance / effective_rim_r.max(0.2);

        // Half-width of the thick uplifted rim crest in `r` units.
        // In radius units, full crest width = `rim_crest_width` (`0.068..0.114` = `3.4%..5.7%` of diameter).
        let half_crest_r = (0.5 * self.rim_crest_width) / effective_rim_r.max(0.2);
        let r_rim_inner = 1.0 - half_crest_r;
        let r_rim_outer = 1.0 + half_crest_r;
        let r_floor_edge = (r_rim_inner * 0.64).clamp(0.42, 0.64);
        let r_ejecta_end = (0.94 / effective_rim_r.max(0.2)).max(r_rim_outer + 0.35);

        let mut col = FormColumn::default();
        let mut bed_offset = 0.0;
        let mut ray_intensity = 0.0_f64;
        let mut slump_scarp = 0.0_f64;
        let mut in_central_peak = 0.0_f64;
        let mut approx_slope = 0.0_f64;

        let in_floor = 1.0 - smoothstep(r_floor_edge * 0.85, r_floor_edge * 1.12, r);
        let in_slump_wall = smoothstep(r_floor_edge * 0.82, r_floor_edge * 1.06, r)
            * (1.0 - smoothstep(r_rim_inner - 0.03, r_rim_inner + 0.02, r));
        let t_crest = (r - r_rim_inner) / (2.0 * half_crest_r).max(0.05);
        let in_rim_crest =
            smootherstep(-0.16, 0.16, t_crest) * (1.0 - smootherstep(0.84, 1.16, t_crest));
        let in_ejecta_blanket = smoothstep(r_rim_outer - 0.02, r_rim_outer + 0.08, r)
            * (1.0 - smoothstep(r_ejecta_end - 0.18, r_ejecta_end + 0.04, r));
        let in_outer_transition = smoothstep(r_ejecta_end - 0.22, r_ejecta_end, r);

        // 1. Excavated breccia crater floor, multi-ring terraced inner slump walls,
        //    and central rebound peak.
        if has_floor {
            let wall_progress =
                ((r - r_floor_edge) / (r_rim_inner - r_floor_edge).max(0.08)).clamp(0.0, 1.0);
            // Multi-ring terraced slump profile stepping from floor (0.0) up to inner rim (1.0).
            let rings = f64::from(self.slump_rings);
            let block_scallop = 0.24 * origin_damp * self.fbm2(ex * 5.8, ez * 5.8);
            bed_offset = block_scallop;
            let scaled = (wall_progress * rings + block_scallop * in_slump_wall).clamp(0.0, rings);
            let terraced = (scaled.floor() + smootherstep(0.24, 0.78, scaled.fract())) / rings;
            let smooth_wall = smootherstep(0.0, 1.0, wall_progress);
            let blended_wall =
                smooth_wall * (1.0 - self.slump_terrace_strength) + terraced * self.slump_terrace_strength;
            let bowl_depth = 1.0 - blended_wall;

            // Hummocky impact melt & breccia floor relief.
            let hummocks = 1.0 + 0.065 * self.fbm2(ex * 11.0 + 0.7, ez * 11.0 - 0.9);
            let floor_excavation = -self.floor_depth * bowl_depth * hummocks;

            // Central rebound peak (complex crater uplift rising smoothly from basin center).
            let peak_dx = (ex - self.central_peak_offset[0] * effective_rim_r) / effective_rim_r;
            let peak_dz = (ez - self.central_peak_offset[1] * effective_rim_r) / effective_rim_r;
            let peak_r = peak_dx.hypot(peak_dz);
            let peak_env = (1.0 - smootherstep(0.0, self.central_peak_radius, peak_r)).powf(1.35);
            let peak_crags = 0.90 + 0.10 * self.fbm2(ex * 14.0, ez * 14.0);
            let peak_height = self.floor_depth * self.central_peak_ratio * peak_env * peak_crags;
            in_central_peak = peak_env;

            // Slump scarp detection (steep risers between concentric slump terraces).
            let riser_phase = scaled.fract();
            let riser_mask = smoothstep(0.20, 0.45, riser_phase) * (1.0 - smoothstep(0.58, 0.84, riser_phase));
            slump_scarp = (in_slump_wall * (0.45 + 0.55 * riser_mask)).clamp(0.0, 1.0);
            approx_slope = approx_slope.max(
                in_slump_wall
                    * (self.floor_depth / ((r_rim_inner - r_floor_edge) * effective_rim_r).max(0.08)),
            );

            col.add(CraterFloor, floor_excavation + peak_height);
        }

        // 2. Thick uplifted ejecta rim crest (3.4%..5.7% width) with gentle broad top
        //    and outer collar tapering smoothly into the continuous ejecta apron.
        if has_rim {
            // Flat-topped broad rim rampart across [r_rim_inner, r_rim_outer].
            let rim_plateau = in_rim_crest;
            // Smooth outer uplifted rim shoulder decaying outward into ejecta apron.
            let outer_shoulder = smoothstep(r_rim_outer - 0.06, r_rim_outer + 0.04, r)
                * (1.0 - smootherstep(r_rim_outer, r_rim_outer + 0.46, r)).powf(1.45);
            // Subtle inner overturned lip support.
            let inner_collar = smoothstep(r_rim_inner - 0.16, r_rim_inner + 0.02, r)
                * (1.0 - smoothstep(r_rim_inner, r_rim_inner + 0.06, r));
            let crest_micro = 0.94 + 0.06 * self.fbm2(ex * 8.5, ez * 8.5);
            let rim_profile = (rim_plateau + 0.62 * outer_shoulder * (1.0 - rim_plateau)
                + 0.30 * inner_collar * (1.0 - rim_plateau))
                .clamp(0.0, 1.0);
            col.add(RaisedRim, self.rim_height * rim_profile * crest_micro);

            if rim_plateau > 0.5 {
                approx_slope = approx_slope.min(0.24);
            }
        }

        // 3. Continuous hummocky breccia blanket & non-uniform ballistic radial ejecta rays.
        if has_ejecta {
            let blanket_t = ((r - r_rim_outer) / (r_ejecta_end - r_rim_outer).max(0.25)).clamp(0.0, 1.0);
            let blanket_env = smoothstep(r_rim_outer - 0.04, r_rim_outer + 0.10, r)
                * (1.0 - smootherstep(0.18, 1.0, blanket_t));
            let hummock_field = 0.72 + 0.28 * (0.5 + 0.5 * self.fbm2(ex * 7.8, ez * 7.8));
            let continuous_blanket = 0.036 * blanket_env * hummock_field;

            // Ballistic radial ejecta rays with subtle downrange deflection & varied reach.
            let ray_warp = 0.085 * origin_damp * self.fbm2(ex * 3.6 + 1.3, ez * 3.6 - 2.2);
            let warped_az = azimuth + ray_warp;
            let mut best_ray = 0.0_f64;
            for i in 0..self.ray_count {
                let da = wrap_angle(warped_az - self.ray_angles[i]).abs();
                let ray_w = self.ray_widths[i] * (0.72 + 0.48 * blanket_t);
                let angular = (-(da / ray_w).powi(2)).exp();
                let ray_decay_start = r_rim_outer + 0.14;
                let ray_decay_end = self.ray_lengths[i].max(ray_decay_start + 0.32);
                let reach = smoothstep(r_rim_outer, r_rim_outer + 0.10, r)
                    * (1.0 - smootherstep(ray_decay_start, ray_decay_end, r));
                best_ray = best_ray.max(angular * reach * self.ray_strengths[i]);
            }
            let ray_ridges = 0.044 * best_ray * (0.78 + 0.22 * hummock_field);
            ray_intensity = best_ray.clamp(0.0, 1.0);
            col.add(Ejecta, continuous_blanket + ray_ridges);
        }

        let mut zone_mask = 0u32;
        if in_floor > 0.40 {
            zone_mask |= ZONE_INNER_BASIN;
        }
        if in_central_peak > 0.30 {
            zone_mask |= ZONE_CENTRAL_REBOUND_OR_DOME;
        }
        if in_slump_wall > 0.35 {
            zone_mask |= ZONE_INNER_WALL;
        }
        if in_rim_crest > 0.45 {
            zone_mask |= ZONE_THICK_RIM_CREST;
        }
        if in_ejecta_blanket > 0.30 {
            zone_mask |= ZONE_TALUS_EJECTA_APRON;
        }
        if in_outer_transition > 0.35 {
            zone_mask |= ZONE_PIEDMONT_TRANSITION;
        }
        if slump_scarp > 0.45 {
            zone_mask |= ZONE_STRATIFIED_FLANK;
        }
        if ray_intensity > 0.32 {
            zone_mask |= ZONE_ACTIVE_THERMAL_OR_RAY;
        }
        if slump_scarp > 0.60 {
            zone_mask |= ZONE_EROSION_GULLY;
        }

        let height_radii = col.height_radii;
        ImpactEval {
            column: col,
            height_radii,
            bed_offset,
            zone_mask,
            in_floor,
            in_central_peak,
            in_slump_wall,
            in_rim_crest,
            in_ejecta_blanket,
            in_outer_transition,
            ray_intensity,
            slump_scarp,
            approx_slope,
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        self.evaluate(p, features).column
    }

    pub(super) fn sample_surface(
        &self,
        p: Point,
        radius_m: f64,
        fade: f64,
        features: &[LandformFeature],
        _material_profile: &str,
        ecology_profile: &str,
    ) -> Option<LandformSurface> {
        let eval = self.evaluate(p, features);
        let (dominant_feature, _strength) = eval.column.dominant?;

        let height_delta_m = eval.height_radii * radius_m * fade;
        let height_q = Q::from_meters(height_delta_m).unwrap_or(Q::ZERO);
        let strata = encode_strata(height_delta_m, self.strata_step_m, eval.bed_offset);

        // Distinct lithologies across shock-melted rim/rays, breccia floor/peak,
        // scree ejecta blanket, and outer alluvial transition.
        let lithology = if eval.in_rim_crest > 0.45 || eval.ray_intensity > 0.40 {
            LITHOLOGY_IMPACT_EJECTA
        } else if eval.in_central_peak > 0.35 || eval.in_floor > 0.45 || eval.in_slump_wall > 0.40 {
            LITHOLOGY_IMPACT_BRECCIA
        } else if eval.in_outer_transition > 0.50 {
            LITHOLOGY_ALLUVIUM
        } else {
            LITHOLOGY_SCREE
        };

        // Erosion peaks on terraced inner slump scarps and fractured central peak.
        let erosion_f = (0.68 * eval.slump_scarp
            + 0.42 * eval.in_central_peak
            + 0.20 * (eval.approx_slope * 0.5).clamp(0.0, 1.0))
            * (1.0 - 0.50 * eval.in_rim_crest);

        // Deposition peaks in fallback breccia floor, continuous ejecta blanket, and rays.
        let deposition_f = (0.76 * eval.in_floor * (1.0 - 0.65 * eval.in_central_peak)
            + 0.72 * eval.in_ejecta_blanket
            + 0.30 * eval.ray_intensity
            + 0.58 * eval.in_outer_transition)
            .clamp(0.0, 1.0);

        // Moisture collects inside the enclosed crater floor basin and distal apron.
        let arid_hint = ecology_profile.contains("arid")
            || ecology_profile.contains("desert")
            || ecology_profile.contains("astral");
        let moisture_scale = if arid_hint { 0.72 } else { 1.0 };
        let moisture_f = ((0.56 * eval.in_floor * (1.0 - eval.in_central_peak)
            + 0.34 * eval.in_outer_transition
            + 0.16 * eval.in_ejecta_blanket)
            * moisture_scale)
            .clamp(0.0, 1.0);

        // Vegetation is sparse on shocked rim/rays/slump walls, recovering on basin floor and outer apron.
        let vegetation_f = ((0.48 * eval.in_outer_transition
            + 0.34 * eval.in_floor * (1.0 - eval.in_central_peak)
            + 0.18 * eval.in_ejecta_blanket * (1.0 - eval.ray_intensity))
            * (1.0 - 0.65 * eval.slump_scarp)
            * moisture_scale)
            .clamp(0.0, 1.0);

        let mut feature_mask = feature_bit(dominant_feature) | eval.zone_mask;
        // Central rebound peak flag is strongest on large complex craters (`diameter >= 180 m`).
        if radius_m * 2.0 < 180.0 {
            feature_mask &= !ZONE_CENTRAL_REBOUND_OR_DOME;
        }
        for &f in features {
            let active = match f {
                LandformFeature::CraterFloor => eval.in_floor > 0.1 || eval.in_slump_wall > 0.1,
                LandformFeature::RaisedRim => eval.in_rim_crest > 0.1 || eval.in_slump_wall > 0.15,
                LandformFeature::Ejecta => eval.in_ejecta_blanket > 0.1 || eval.ray_intensity > 0.1,
                _ => false,
            };
            if active {
                feature_mask |= feature_bit(f);
            }
        }

        Some(LandformSurface {
            height_q,
            lithology,
            strata,
            erosion: quantize_u8(erosion_f),
            deposition: quantize_u8(deposition_f),
            moisture: quantize_u8(moisture_f),
            vegetation: quantize_u8(vegetation_f),
            feature_mask,
        })
    }
}

#[inline]
fn wrap_angle(mut a: f64) -> f64 {
    while a > PI {
        a -= TAU;
    }
    while a < -PI {
        a += TAU;
    }
    a
}
