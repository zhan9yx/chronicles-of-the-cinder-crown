use std::f64::consts::PI;

use super::field::{
    encode_strata, feature_bit, quantize_u8, LandformSurface, LITHOLOGY_ALLUVIUM, LITHOLOGY_BASALT,
    LITHOLOGY_SCORIA, LITHOLOGY_SCREE, LITHOLOGY_SULFUR_CRUST, ZONE_ACTIVE_THERMAL_OR_RAY,
    ZONE_CENTRAL_REBOUND_OR_DOME, ZONE_EROSION_GULLY, ZONE_INNER_BASIN, ZONE_INNER_WALL,
    ZONE_PIEDMONT_TRANSITION, ZONE_STRATIFIED_FLANK, ZONE_TALUS_EJECTA_APRON, ZONE_THICK_RIM_CREST,
};
use super::{
    band, random_between, smootherstep, smoothstep, FormColumn, LandformFeature, Point, SeedRng,
    TAU,
};
use crate::relief::Q;

const MAX_GULLIES: usize = 11;
const WAVE_OCTAVES: usize = 4;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum VolcanicRegime {
    Active,
    Dormant,
    Ancient,
}

#[derive(Debug, Clone)]
pub(super) struct Volcanic {
    cone_height: f64,
    flank_power: f64,
    summit_shift_x: f64,
    summit_shift_z: f64,
    ellipticity: f64,
    caldera_radius: f64,
    /// Annular rim plateau width in landform-radius units (`0.082..0.146` => `4.1%..7.3%` of diameter).
    rim_plateau_width: f64,
    /// Caldera excavation depth as a fraction of edifice height (`0.42..0.50`).
    caldera_depth_ratio: f64,
    /// Chunky annular crater rim lip height boost (`0.06..0.10` of edifice height).
    rim_lip_boost: f64,
    rim_breach_angle: f64,
    rim_breach_depth: f64,
    resurgent_dome_height: f64,
    resurgent_offset: [f64; 2],
    /// Target physical basalt bed thickness in meters (`2.2..3.8 m`).
    strata_step_m: f64,
    /// Number of stepped basalt layers across the outer flank elevation.
    strata_bands: f64,
    strata_prominence: f64,
    flow_warp: f64,
    flow_width: f64,
    regime_roll: f64,
    phase: f64,
    wave_cos: [f64; WAVE_OCTAVES],
    wave_sin: [f64; WAVE_OCTAVES],
    wave_phase: [f64; WAVE_OCTAVES],
    rim_harmonics: [f64; 4],
    gully_count: usize,
    gully_angles: [f64; MAX_GULLIES],
    gully_widths: [f64; MAX_GULLIES],
    gully_depths: [f64; MAX_GULLIES],
    gully_trib_sign: [f64; MAX_GULLIES],
}

struct VolcanicEval {
    column: FormColumn,
    height_radii: f64,
    bed_offset: f64,
    zone_mask: u32,
    in_basin: f64,
    in_inner_wall: f64,
    in_rim_plateau: f64,
    in_outer_flank: f64,
    in_talus_apron: f64,
    in_piedmont: f64,
    gully_intensity: f64,
    strata_exposure: f64,
    lava_intensity: f64,
    dome_intensity: f64,
    approx_slope: f64,
}

impl Volcanic {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let mut wave_cos = [0.0; WAVE_OCTAVES];
        let mut wave_sin = [0.0; WAVE_OCTAVES];
        let mut wave_phase = [0.0; WAVE_OCTAVES];
        let mut base_angle = random_between(rng, 0.0, TAU);
        for i in 0..WAVE_OCTAVES {
            // Golden-angle stepping prevents grid-aligned or 5-petal symmetry artifacts.
            let (s, c) = base_angle.sin_cos();
            wave_cos[i] = c;
            wave_sin[i] = s;
            wave_phase[i] = random_between(rng, 0.0, TAU);
            base_angle += 2.399_963_229_728_653 + random_between(rng, -0.18, 0.18);
        }

        let rim_harmonics = [
            random_between(rng, 0.0, TAU),
            random_between(rng, 0.0, TAU),
            random_between(rng, 0.0, TAU),
            random_between(rng, 0.0, TAU),
        ];

        // 7..=11 non-uniformly spaced drainage gullies (explicitly avoiding regular star spokes).
        let gully_count = 7 + (rng.next_u64() as usize % (MAX_GULLIES - 7 + 1));
        let mut gully_angles = [0.0; MAX_GULLIES];
        let mut gully_widths = [0.0; MAX_GULLIES];
        let mut gully_depths = [0.0; MAX_GULLIES];
        let mut gully_trib_sign = [1.0; MAX_GULLIES];
        let base_step = TAU / (gully_count as f64);
        let gully_origin = random_between(rng, 0.0, TAU);
        for i in 0..gully_count {
            let jitter = random_between(rng, -0.34, 0.34) * base_step;
            gully_angles[i] = wrap_angle(gully_origin + (i as f64) * base_step + jitter);
            gully_widths[i] = random_between(rng, 0.024, 0.048);
            gully_depths[i] = random_between(rng, 0.55, 1.0);
            gully_trib_sign[i] = if (rng.next_u64() & 1) == 0 { 1.0 } else { -1.0 };
        }

        Self {
            cone_height: random_between(rng, 0.50, 0.78),
            flank_power: random_between(rng, 1.28, 1.66),
            summit_shift_x: random_between(rng, -0.10, 0.07),
            summit_shift_z: random_between(rng, -0.07, 0.07),
            ellipticity: random_between(rng, 0.90, 1.10),
            caldera_radius: random_between(rng, 0.165, 0.235),
            rim_plateau_width: random_between(rng, 0.084, 0.144),
            caldera_depth_ratio: random_between(rng, 0.42, 0.50),
            rim_lip_boost: random_between(rng, 0.062, 0.098),
            rim_breach_angle: random_between(rng, -PI, PI),
            rim_breach_depth: random_between(rng, 0.05, 0.18),
            resurgent_dome_height: random_between(rng, 0.055, 0.105),
            resurgent_offset: [
                random_between(rng, -0.045, 0.045),
                random_between(rng, -0.045, 0.045),
            ],
            strata_step_m: random_between(rng, 2.2, 3.8),
            strata_bands: random_between(rng, 24.0, 38.0),
            strata_prominence: random_between(rng, 0.62, 0.88),
            flow_warp: random_between(rng, 0.09, 0.19),
            flow_width: random_between(rng, 0.042, 0.074),
            regime_roll: rng.next_f64(),
            phase: random_between(rng, 0.0, TAU),
            wave_cos,
            wave_sin,
            wave_phase,
            rim_harmonics,
            gully_count,
            gully_angles,
            gully_widths,
            gully_depths,
            gully_trib_sign,
        }
    }

    pub(super) fn regime(&self, features: &[LandformFeature]) -> VolcanicRegime {
        let has_lava = features.contains(&LandformFeature::LavaFlow);
        let has_caldera = features.contains(&LandformFeature::Caldera);

        let mut score = self.regime_roll;
        if has_lava && !has_caldera {
            score -= 0.12;
        } else if has_caldera && !has_lava {
            score += 0.10;
        }

        if score < 0.34 {
            VolcanicRegime::Active
        } else if score < 0.67 {
            VolcanicRegime::Dormant
        } else {
            VolcanicRegime::Ancient
        }
    }

    fn fbm2(&self, x: f64, z: f64) -> f64 {
        const FREQS: [f64; WAVE_OCTAVES] = [1.0, 1.93, 3.71, 7.19];
        const AMPS: [f64; WAVE_OCTAVES] = [0.48, 0.27, 0.16, 0.09];
        let mut sum = 0.0;
        for i in 0..WAVE_OCTAVES {
            let proj = (x * self.wave_cos[i] + z * self.wave_sin[i]) * FREQS[i];
            let cross = (-x * self.wave_sin[i] + z * self.wave_cos[i]) * (FREQS[i] * 0.61);
            sum += AMPS[i] * (proj + self.wave_phase[i]).sin() * (cross - self.wave_phase[i] * 0.7).cos();
        }
        sum
    }

    fn evaluate(&self, p: Point, features: &[LandformFeature], regime: VolcanicRegime) -> VolcanicEval {
        use LandformFeature::{Caldera, Cone, LavaFlow};
        let has_cone = features.contains(&Cone);
        let has_caldera = features.contains(&Caldera);
        let has_lava = features.contains(&LavaFlow);

        let u = p.x - self.summit_shift_x;
        let v = (p.z - self.summit_shift_z) * self.ellipticity;
        let raw_r = u.hypot(v);
        let origin_damp = smoothstep(0.0, 0.075, raw_r);

        // Domain-warped edifice coordinates for organic, non-star silhouette.
        let warp_x = self.fbm2(u * 2.3 + 1.1, v * 2.3 - 0.7);
        let warp_z = self.fbm2(u * 2.3 - 1.9, v * 2.3 + 1.4);
        let wu = u + 0.036 * origin_damp * warp_x;
        let wv = v + 0.036 * origin_damp * warp_z;
        let r = wu.hypot(wv);
        let angle = wv.atan2(wu);

        // Subtle multi-harmonic rim outline modulation (mixed frequencies 2/3/5/7, no star symmetry).
        let rim_wobble = 0.026 * (2.0 * angle + self.rim_harmonics[0]).sin()
            + 0.020 * (3.0 * angle + self.rim_harmonics[1]).cos()
            + 0.011 * (5.0 * angle + self.rim_harmonics[2]).sin()
            + 0.008 * (7.0 * angle + self.rim_harmonics[3]).cos();
        let rim_scale = 1.0 + origin_damp * rim_wobble;
        let rim_width_mod = 0.94 + 0.12 * (0.5 + 0.5 * self.fbm2(wu * 3.1, wv * 3.1));

        // Zone radial boundaries (in units of landform radius R = diameter / 2).
        let r_rim_inner = self.caldera_radius * rim_scale;
        let rim_w = self.rim_plateau_width * rim_width_mod;
        let r_rim_outer = r_rim_inner + rim_w;
        let r_basin_end = r_rim_inner * 0.56;
        let flank_extent_mod = 0.94 + 0.10 * (0.5 + 0.5 * self.fbm2(wu * 1.9 - 0.5, wv * 1.9 + 0.8));
        let r_flank_end = 0.65 * flank_extent_mod;
        let r_apron_end = 0.89 * (0.96 + 0.05 * flank_extent_mod);

        // Softness / weathering scaling by geological activity regime.
        let (strata_mult, gully_mult, rim_weathering) = match regime {
            VolcanicRegime::Active => (1.08, 0.84, 1.0),
            VolcanicRegime::Dormant => (0.98, 1.04, 0.96),
            VolcanicRegime::Ancient => (0.82, 1.24, 0.90),
        };

        let mut col = FormColumn::default();
        let mut bed_offset = 0.0;
        let mut gully_intensity = 0.0_f64;
        let mut strata_exposure = 0.0_f64;
        let mut lava_intensity = 0.0_f64;
        let mut dome_intensity = 0.0_f64;
        let mut approx_slope = 0.0_f64;

        // Zone membership weights (0..1) for downstream geological surface synthesis.
        let in_basin = if has_caldera {
            1.0 - smoothstep(r_basin_end * 0.82, r_basin_end * 1.12, r)
        } else {
            0.0
        };
        let in_inner_wall = if has_caldera {
            smoothstep(r_basin_end * 0.78, r_basin_end * 1.05, r)
                * (1.0 - smoothstep(r_rim_inner - 0.015, r_rim_inner + 0.012, r))
        } else {
            0.0
        };
        let t_rim = (r - r_rim_inner) / rim_w.max(0.04);
        let in_rim_plateau = smoothstep(-0.14, 0.14, t_rim) * (1.0 - smoothstep(0.86, 1.14, t_rim));
        let in_outer_flank =
            smoothstep(r_rim_outer - 0.015, r_rim_outer + 0.045, r)
                * (1.0 - smoothstep(r_flank_end - 0.05, r_flank_end + 0.05, r));
        let in_talus_apron = smoothstep(r_flank_end - 0.06, r_flank_end + 0.04, r)
            * (1.0 - smoothstep(r_apron_end - 0.08, r_apron_end + 0.03, r));
        let in_piedmont = smoothstep(r_apron_end - 0.12, r_apron_end + 0.02, r);

        // 1. Broad volcanic edifice with flat summit plateau, stepped basalt flank,
        //    warped slope-following erosion gullies, and concave talus scree apron.
        if has_cone {
            let u_out = ((r - r_rim_outer) / (r_apron_end - r_rim_outer).max(0.1)).clamp(0.0, 1.0);
            // C1-smooth convex shoulder leaving the annular rim plateau, followed by concave flank.
            let shoulder_blend = smootherstep(0.0, 0.15, u_out);
            let u_curved =
                shoulder_blend * u_out + (1.0 - shoulder_blend) * (u_out * u_out / 0.15);
            let base_flank = (1.0 - u_curved).max(0.0).powf(self.flank_power);

            // Concave talus scree apron adds depositional footing at lower slope.
            let apron_env =
                smoothstep(0.42, 0.72, u_out) * (1.0 - smoothstep(0.76, 1.0, u_out));
            let talus_skirt = 0.095 * apron_env * (1.0 - u_out);
            let mut h_cone = self.cone_height * (base_flank + talus_skirt);

            // Without a caldera cutout, crown the broad summit gently.
            if !has_caldera {
                let summit_crown = 1.0 - smootherstep(0.0, r_rim_outer * 0.92, r);
                h_cone += self.cone_height * 0.075 * summit_crown;
            }

            // 2-4m stepped basalt strata with irregular fracture offsets on outer flank.
            let strata_env = smoothstep(r_rim_outer + 0.012, r_rim_outer + 0.065, r)
                * (1.0 - smoothstep(r_flank_end - 0.04, r_flank_end + 0.08, r));
            let step_h = self.cone_height / self.strata_bands;
            let fracture_warp = 0.62 * self.fbm2(wu * 5.4 + 2.7, wv * 5.4 - 1.9);
            bed_offset = fracture_warp;
            let s_phase = (h_cone / step_h + fracture_warp).rem_euclid(1.0);
            // Asymmetric basalt lava bench: broad sub-horizontal tread + steeper columnar riser.
            let bench_wave = smoothstep(0.16, 0.50, s_phase) - s_phase;
            let ledge_delta =
                strata_env * self.strata_prominence * strata_mult * step_h * 0.85 * bench_wave;
            h_cone += ledge_delta;
            strata_exposure = strata_env * (0.45 + 0.55 * (1.0 - (s_phase - 0.33).abs() * 3.0).clamp(0.0, 1.0));

            // Slope-following warped drainage gullies (barrancos) + distal alluvial fans.
            let flow_warp_ang = 0.28 * self.fbm2(wu * 3.3 - 2.1, wv * 3.3 + 4.3)
                + 0.11 * self.fbm2(wu * 6.8 + 0.9, wv * 6.8 - 3.2);
            let warped_angle = angle + origin_damp * flow_warp_ang;
            let mut best_gully = 0.0_f64;
            let mut best_interfluve = 0.0_f64;
            for i in 0..self.gully_count {
                let da = wrap_angle(warped_angle - self.gully_angles[i]);
                let arc = da.abs() * r.max(0.08);
                let ch_w = self.gully_widths[i] * (0.72 + 0.72 * u_out);
                let primary = (-(arc / ch_w).powi(2)).exp() * self.gully_depths[i];

                // Secondary tributary branching below mid-upper flank.
                let trib_branch = smoothstep(0.24, 0.72, u_out);
                let da_trib = wrap_angle(
                    da - self.gully_trib_sign[i] * 0.105 * (0.35 + 0.65 * trib_branch),
                );
                let arc_trib = da_trib.abs() * r.max(0.08);
                let trib_w = ch_w * 0.68;
                let tributary =
                    (-(arc_trib / trib_w).powi(2)).exp() * self.gully_depths[i] * 0.62 * trib_branch;

                let channel = primary.max(tributary);
                best_gully = best_gully.max(channel);

                // Flanking interfluve ridge shoulders alongside incised channels.
                let shoulder = band((arc / ch_w) - 1.35, 0.65) * self.gully_depths[i];
                best_interfluve = best_interfluve.max(shoulder);
            }

            let gully_env = smoothstep(r_rim_outer + 0.025, r_rim_outer + 0.14, r)
                * (1.0 - smoothstep(r_flank_end + 0.01, r_apron_end - 0.02, r));
            let fan_env = smoothstep(r_flank_end - 0.02, r_flank_end + 0.09, r)
                * (1.0 - smoothstep(r_apron_end - 0.06, r_apron_end + 0.04, r));
            let incision =
                gully_env * self.cone_height * 0.058 * gully_mult * best_gully;
            let interfluve_lift =
                gully_env * self.cone_height * 0.014 * gully_mult * best_interfluve;
            let debris_fan =
                fan_env * self.cone_height * 0.024 * best_gully;

            h_cone = (h_cone - incision + interfluve_lift + debris_fan).max(0.0);
            gully_intensity = (gully_env * best_gully).clamp(0.0, 1.0);

            // Estimate macro flank slope for downstream erosion/vegetation calculation.
            let flank_slope = if r > r_rim_outer && r < r_apron_end {
                self.cone_height * self.flank_power * (1.0 - u_curved).max(0.0).powf((self.flank_power - 1.0).max(0.15))
                    / (r_apron_end - r_rim_outer).max(0.1)
            } else {
                0.08
            };
            approx_slope = approx_slope.max(flank_slope);

            col.add(Cone, h_cone);
        }

        // 2. Thick-rimmed caldera: chunky annular rim plateau (3-8% diameter) + terraced inner wall
        //    + moderate (-0.42..-0.50) caldera excavation + resurgent dome.
        if has_caldera {
            let ref_height = if has_cone {
                self.cone_height
            } else {
                self.cone_height * 0.62
            };

            // Gentle natural rim breach on one sector (never erases the plateau).
            let breach_ang = wrap_angle(angle - self.rim_breach_angle).abs();
            let breach_notch = 1.0 - smoothstep(0.12, 0.42, breach_ang);
            let breach_scale = 1.0 - self.rim_breach_depth * breach_notch;

            // Flat-topped chunky annular crater rim shelf across [r_rim_inner, r_rim_outer].
            // Constant 1.0 across t_rim in [0.16, 0.84] so the summit crest is genuinely thick and broad.
            let rim_plateau =
                smootherstep(-0.18, 0.16, t_rim) * (1.0 - smootherstep(0.84, 1.18, t_rim));
            let rim_micro = 0.94 + 0.06 * self.fbm2(wu * 9.0, wv * 9.0);
            let rim_lip = if has_cone {
                ref_height * self.rim_lip_boost * rim_weathering * rim_plateau * breach_scale * rim_micro
            } else {
                // Standalone caldera (shield caldera without cone) builds its own raised thick rim & outer tuff skirt.
                let outer_collar = smoothstep(r_rim_inner, r_rim_outer, r)
                    * (1.0 - smootherstep(r_rim_outer, r_apron_end * 0.90, r));
                ref_height
                    * (0.28 * rim_plateau * breach_scale * rim_micro + 0.16 * outer_collar)
            };

            // Inner caldera wall with 3 subtle terraced slump ledges, descending smoothly to basin floor.
            let inner_t = ((r - r_basin_end) / (r_rim_inner - r_basin_end).max(0.03)).clamp(0.0, 1.0);
            let wall_curve = 1.0 - smootherstep(0.0, 1.0, inner_t);
            let inner_bench = (3.0 * inner_t + 0.25 * self.fbm2(wu * 7.5, wv * 7.5)).rem_euclid(1.0);
            let inner_step_delta = in_inner_wall
                * 0.022
                * ref_height
                * (smoothstep(0.22, 0.55, inner_bench) - inner_bench);
            let excavation = -ref_height * self.caldera_depth_ratio * wall_curve + inner_step_delta;

            // Resurgent dome / fumarole mound inside inner caldera basin.
            let dome_dist = (wu - self.resurgent_offset[0]).hypot(wv - self.resurgent_offset[1]);
            let dome_shape = 1.0 - smootherstep(0.015, r_basin_end * 0.82, dome_dist);
            let dome_mult = match regime {
                VolcanicRegime::Active => 1.12,
                VolcanicRegime::Dormant => 0.95,
                VolcanicRegime::Ancient => 0.65,
            };
            let dome = ref_height * self.resurgent_dome_height * dome_mult * dome_shape;
            dome_intensity = dome_shape * in_basin;

            let caldera_delta = rim_lip + excavation + dome;
            col.add(Caldera, caldera_delta);

            if in_inner_wall > 0.25 {
                let inner_slope =
                    (ref_height * self.caldera_depth_ratio) / (r_rim_inner - r_basin_end).max(0.04);
                approx_slope = approx_slope.max(inner_slope);
                strata_exposure = strata_exposure.max(in_inner_wall * 0.85);
            }
            if in_rim_plateau > 0.5 {
                // On the broad rim plateau itself, surface slope is gentle.
                approx_slope = approx_slope.min(0.22);
            }
        }

        // 3. Meandering multi-lobe basalt lava flow with lateral levees and cooling rope ridges.
        if has_lava {
            let (bs, bc) = self.rim_breach_angle.sin_cos();
            let along = wu * bc + wv * bs;
            let cross_raw = -wu * bs + wv * bc;
            let start_r = if has_caldera { r_rim_inner * 0.85 } else { 0.04 };
            let run = smoothstep(start_r, start_r + 0.14, along)
                * (1.0 - smoothstep(0.74, 0.94, along));
            let meander = self.flow_warp
                * ((4.6 * along + self.phase).sin()
                    + 0.42 * (8.9 * along - self.phase * 0.6).cos()
                    - self.phase.sin()
                    - 0.42 * (-self.phase * 0.6).cos());
            let across = (cross_raw - meander).abs();
            let width = (self.flow_width + 0.11 * (along - start_r).max(0.0)).max(0.025);
            let lobe = 1.0 - smoothstep(0.62 * width, width, across);
            let levee = band(across - width * 0.78, width * 0.28);
            let rope_folds =
                0.86 + 0.14 * (48.0 * (along + 0.6 * across * across) + self.phase).cos();
            let flow_height = run * (0.075 * lobe * rope_folds + 0.032 * levee);
            col.add(LavaFlow, flow_height);
            lava_intensity = (run * (lobe + 0.6 * levee)).clamp(0.0, 1.0);
        }

        let mut zone_mask = 0u32;
        if in_basin > 0.45 {
            zone_mask |= ZONE_INNER_BASIN;
        }
        if in_inner_wall > 0.35 {
            zone_mask |= ZONE_INNER_WALL;
        }
        if in_rim_plateau > 0.45 {
            zone_mask |= ZONE_THICK_RIM_CREST;
        }
        if in_outer_flank > 0.35 {
            zone_mask |= ZONE_STRATIFIED_FLANK;
        }
        if gully_intensity > 0.28 {
            zone_mask |= ZONE_EROSION_GULLY;
        }
        if in_talus_apron > 0.35 {
            zone_mask |= ZONE_TALUS_EJECTA_APRON;
        }
        if in_piedmont > 0.35 {
            zone_mask |= ZONE_PIEDMONT_TRANSITION;
        }
        if dome_intensity > 0.35 {
            zone_mask |= ZONE_CENTRAL_REBOUND_OR_DOME;
        }
        if (regime == VolcanicRegime::Active && (lava_intensity > 0.25 || dome_intensity > 0.35 || in_basin > 0.5))
            || lava_intensity > 0.55
        {
            zone_mask |= ZONE_ACTIVE_THERMAL_OR_RAY;
        }

        let height_radii = col.height_radii;
        VolcanicEval {
            column: col,
            height_radii,
            bed_offset,
            zone_mask,
            in_basin,
            in_inner_wall,
            in_rim_plateau,
            in_outer_flank,
            in_talus_apron,
            in_piedmont,
            gully_intensity,
            strata_exposure,
            lava_intensity,
            dome_intensity,
            approx_slope,
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        let regime = self.regime(features);
        self.evaluate(p, features, regime).column
    }

    pub(super) fn sample_surface(
        &self,
        p: Point,
        radius_m: f64,
        fade: f64,
        features: &[LandformFeature],
        material_profile: &str,
        ecology_profile: &str,
    ) -> Option<LandformSurface> {
        // Geometry regime depends only on seed + recipe features so `sample_surface().height_q`
        // matches `sample().height_delta_m` identically for every recipe.
        let geo_regime = self.regime(features);
        let eval = self.evaluate(p, features, geo_regime);
        let (dominant_feature, _strength) = eval.column.dominant?;

        // Surface ecology/lithology regime additionally respects authored material/ecology hints.
        let regime = if ecology_profile.contains("sulfur")
            || ecology_profile.contains("lava")
            || ecology_profile.contains("rift")
            || material_profile.contains("obsidian")
        {
            match geo_regime {
                VolcanicRegime::Ancient => VolcanicRegime::Dormant,
                _ => VolcanicRegime::Active,
            }
        } else if ecology_profile.contains("lagoon")
            || ecology_profile.contains("forest")
            || ecology_profile.contains("meadow")
        {
            match geo_regime {
                VolcanicRegime::Active => VolcanicRegime::Dormant,
                _ => VolcanicRegime::Ancient,
            }
        } else {
            geo_regime
        };

        let height_delta_m = eval.height_radii * radius_m * fade;
        let height_q = Q::from_meters(height_delta_m).unwrap_or(Q::ZERO);
        let strata = encode_strata(height_delta_m, self.strata_step_m, eval.bed_offset);

        // Lithology classification distinguishing active sulfur vents, summit scoria,
        // stepped basalt cliffs/lava flows, concave ash/scree apron, and piedmont soil.
        let lithology = if eval.lava_intensity > 0.42 {
            LITHOLOGY_BASALT
        } else if regime == VolcanicRegime::Active
            && (eval.dome_intensity > 0.35 || eval.in_basin > 0.55)
        {
            LITHOLOGY_SULFUR_CRUST
        } else if eval.in_rim_plateau > 0.45 {
            match regime {
                VolcanicRegime::Active => LITHOLOGY_SCORIA,
                VolcanicRegime::Dormant => {
                    if eval.strata_exposure > 0.45 {
                        LITHOLOGY_BASALT
                    } else {
                        LITHOLOGY_SCORIA
                    }
                }
                VolcanicRegime::Ancient => LITHOLOGY_BASALT,
            }
        } else if eval.in_inner_wall > 0.35 || (eval.in_outer_flank > 0.35 && eval.strata_exposure > 0.25)
        {
            LITHOLOGY_BASALT
        } else if eval.in_piedmont > 0.45 {
            LITHOLOGY_ALLUVIUM
        } else if eval.in_talus_apron > 0.30 || eval.in_basin > 0.40 {
            if eval.in_basin > 0.40 && regime == VolcanicRegime::Ancient {
                LITHOLOGY_ALLUVIUM
            } else {
                LITHOLOGY_SCREE
            }
        } else {
            LITHOLOGY_BASALT
        };

        // Erosion: peaks in incised drainage gullies, steep inner walls, and exposed basalt cliffs.
        let erosion_f = (0.58 * eval.gully_intensity
            + 0.35 * eval.in_inner_wall
            + 0.28 * eval.strata_exposure
            + 0.22 * (eval.approx_slope * 0.55).clamp(0.0, 1.0))
            * (1.0 - 0.55 * eval.in_rim_plateau)
            * match regime {
                VolcanicRegime::Active => 0.85,
                VolcanicRegime::Dormant => 1.0,
                VolcanicRegime::Ancient => 1.15,
            };

        // Deposition: peaks in concave talus scree apron, piedmont alluvial fan, and caldera basin floor.
        let deposition_f = (0.78 * eval.in_talus_apron
            + 0.88 * eval.in_piedmont
            + 0.52 * eval.in_basin
            + 0.22 * eval.in_rim_plateau)
            * (1.0 - 0.55 * eval.gully_intensity)
            * (1.0 - 0.45 * eval.lava_intensity);

        // Moisture: accumulates in drainage gullies, piedmont springs, and dormant/ancient caldera basins.
        let basin_moisture = match regime {
            VolcanicRegime::Active => 0.08,
            VolcanicRegime::Dormant => 0.48,
            VolcanicRegime::Ancient => 0.78,
        };
        let moisture_f = (basin_moisture * eval.in_basin
            + 0.46 * eval.gully_intensity
            + 0.62 * eval.in_piedmont
            + 0.26 * eval.in_talus_apron
            + 0.14 * eval.in_outer_flank)
            * (1.0 - 0.72 * eval.lava_intensity);

        // Vegetation: driven jointly by activity regime, elevation, slope, soil deposition, and moisture.
        // Active lava cones remain stark and barren near the summit/rim; ancient cones host lush flanks.
        let elev_norm = (eval.height_radii / self.cone_height.max(0.2)).clamp(0.0, 1.2);
        let slope_penalty = (1.0 - eval.approx_slope * 0.55).clamp(0.15, 1.0);
        let soil_support = (0.20 + 0.80 * deposition_f.clamp(0.0, 1.0)) * (0.25 + 0.75 * moisture_f.clamp(0.0, 1.0));
        let vegetation_f = match regime {
            VolcanicRegime::Active => {
                // Barren scoria/sulfur summit & fresh basalt upper flanks; sparse pioneer scrub only on far piedmont.
                let pioneer = eval.in_piedmont * 0.28 + eval.in_talus_apron * 0.08;
                (pioneer * (1.0 - eval.lava_intensity) * (1.0 - 0.85 * elev_norm)).clamp(0.0, 0.30)
            }
            VolcanicRegime::Dormant => {
                // Lichen/scrub on mid-flank benches & gullies; woodland on concave piedmont transition.
                let base = 0.74 * eval.in_piedmont
                    + 0.44 * eval.in_talus_apron
                    + 0.28 * eval.gully_intensity
                    + 0.16 * eval.in_outer_flank * (1.0 - eval.strata_exposure)
                    + 0.18 * eval.in_basin;
                (base * slope_penalty * (0.55 + 0.45 * soil_support) * (1.0 - 0.60 * eval.lava_intensity))
                    .clamp(0.0, 0.84)
            }
            VolcanicRegime::Ancient => {
                // Weathered volcanic flanks, vegetated gullies, caldera meadow, and forested piedmont.
                let base = 0.90 * eval.in_piedmont
                    + 0.72 * eval.in_talus_apron
                    + 0.56 * eval.in_basin
                    + 0.50 * eval.gully_intensity
                    + 0.38 * eval.in_outer_flank
                    + 0.30 * eval.in_rim_plateau;
                (base * slope_penalty * (0.65 + 0.35 * soil_support)).clamp(0.0, 0.96)
            }
        };

        let mut feature_mask = feature_bit(dominant_feature) | eval.zone_mask;
        for &f in features {
            let active = match f {
                LandformFeature::Cone => eval.in_outer_flank > 0.1 || eval.in_talus_apron > 0.1 || eval.in_rim_plateau > 0.1,
                LandformFeature::Caldera => eval.in_basin > 0.1 || eval.in_inner_wall > 0.1 || eval.in_rim_plateau > 0.1,
                LandformFeature::LavaFlow => eval.lava_intensity > 0.15,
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
