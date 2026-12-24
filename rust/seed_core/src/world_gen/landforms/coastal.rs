use serde::{Deserialize, Serialize};

use super::{
    band, random_between, smootherstep, smoothstep, stepped, FormColumn, Geometry,
    LandformFeature, LandformInstance, Point, SeedRng, TAU,
};

const MAX_SEA_STACKS: usize = 2;
const MAX_ISLETS: usize = 5;

/// Geomorphological coastal hydrology zone classification for shoreline and fluid coupling.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CoastalZoneKind {
    OffshoreReef,
    IslandChain,
    SeaStack,
    IntertidalBench,
    ShelteredCoveBeach,
    WaveCutNotch,
    SeaCliffFace,
    HeadlandSprayZone,
    CoastalUpland,
}

/// Explicit shoreline and tidewater elevation hydrology hint for coastal landform samples.
///
/// Downstream fluid, wetness, spray VFX, and navigation systems consume this hint alongside
/// `LandformSample` without relying on baked water geometry.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CoastalHydrologyHint {
    pub zone: CoastalZoneKind,
    /// Signed cross-shore distance in metres (negative seaward, positive landward).
    pub shore_distance_m: f64,
    /// Sampled solid terrain elevation in world metres (`base_surface_m + height_delta_m`).
    pub surface_elevation_m: f64,
    /// Mean tidewater elevation in world metres.
    pub mean_tide_elevation_m: f64,
    /// High-tide swash and wave-cut notch ceiling elevation in world metres.
    pub high_tide_elevation_m: f64,
    /// Low-tide intertidal bench floor elevation in world metres.
    pub low_tide_elevation_m: f64,
    /// `[0.0, 1.0]` wave-cut notch incision intensity along the cliff toe.
    pub wave_cut_notch_strength: f64,
    /// `[0.0, 1.0]` intertidal inundation weight across wave-cut benches and cove foreshores.
    pub intertidal_band_weight: f64,
    /// `[0.0, 1.0]` salt-spray and wave-runup intensity on exposed headlands and sea stacks.
    pub headland_spray_intensity: f64,
    /// `[0.0, 1.0]` sheltered cove wave-attenuation factor favoring shingle/sand beaches.
    pub cove_shelter_factor: f64,
    /// `[0.0, 1.0]` offshore wave-break sheltering from island chains, reefs, and sea stacks.
    pub wave_break_factor: f64,
    /// Dominant coastal feature at this sample.
    pub feature: LandformFeature,
}

#[derive(Debug, Clone, Copy)]
struct SeaStackSpec {
    x: f64,
    z: f64,
    radius: f64,
    height: f64,
    flute_phase: f64,
}

#[derive(Debug, Clone, Copy)]
struct OffshoreIslet {
    x: f64,
    z: f64,
    rx: f64,
    rz: f64,
    height: f64,
    cos_rot: f64,
    sin_rot: f64,
}

#[derive(Debug, Clone)]
pub(super) struct Coastal {
    cliff_height: f64,
    cliff_steps: u32,
    coast_bend: f64,
    coast_harmonic: f64,
    headland_z: f64,
    cove_z: f64,
    cove_width: f64,
    bench_width: f64,
    reef_span: f64,
    sea_stacks: [SeaStackSpec; MAX_SEA_STACKS],
    island_count: usize,
    islets: [OffshoreIslet; MAX_ISLETS],
    phase: f64,
    strata_phase: f64,
}

impl Coastal {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let cliff_height = random_between(rng, 0.18, 0.35);
        let cliff_steps = rng.range_i32(3, 5) as u32;
        let coast_bend = random_between(rng, 0.08, 0.20);
        let coast_harmonic = random_between(rng, 0.025, 0.068);
        let headland_z = random_between(rng, -0.26, 0.22);
        let cove_sign = if headland_z >= 0.0 { -1.0 } else { 1.0 };
        let cove_z = (headland_z + cove_sign * random_between(rng, 0.34, 0.46)).clamp(-0.56, 0.56);
        let cove_width = random_between(rng, 0.16, 0.24);
        let bench_width = random_between(rng, 0.22, 0.34);
        let reef_span = random_between(rng, 0.27, 0.39);
        let phase = random_between(rng, 0.0, TAU);
        let strata_phase = random_between(rng, 0.0, TAU);

        // Two detached offshore sea stacks eroded off the headland promontory tip.
        let mut sea_stacks = [SeaStackSpec {
            x: 0.0,
            z: 0.0,
            radius: 0.05,
            height: 0.1,
            flute_phase: 0.0,
        }; MAX_SEA_STACKS];
        for (idx, stack) in sea_stacks.iter_mut().enumerate() {
            let step = idx as f64;
            let z = (headland_z + random_between(rng, -0.14, 0.14) + (step - 0.5) * 0.16)
                .clamp(-0.58, 0.58);
            let shore = coast_bend * (4.2 * z + phase).sin()
                + coast_harmonic * (9.3 * z + strata_phase).cos();
            let seaward_offset = 0.38 + step * 0.15 + random_between(rng, 0.0, 0.08);
            let x = (shore - seaward_offset).clamp(-0.68, -0.22);
            *stack = SeaStackSpec {
                x,
                z,
                radius: random_between(rng, 0.048, 0.078) * (1.0 - 0.14 * step),
                height: cliff_height * random_between(rng, 0.42, 0.66) * (1.0 - 0.15 * step),
                flute_phase: random_between(rng, 0.0, TAU),
            };
        }

        // Offshore island chain / archipelago / atoll reef-crest islets along a seaward arc.
        let island_count = rng.range_i32(3, MAX_ISLETS as i32) as usize;
        let arc_start = random_between(rng, -0.82, -0.52);
        let arc_end = random_between(rng, 0.52, 0.84);
        let mut islets = [OffshoreIslet {
            x: 0.0,
            z: 0.0,
            rx: 0.06,
            rz: 0.08,
            height: 0.08,
            cos_rot: 1.0,
            sin_rot: 0.0,
        }; MAX_ISLETS];
        for (idx, islet) in islets.iter_mut().enumerate() {
            let t = if island_count > 1 {
                (idx as f64) / ((island_count - 1) as f64)
            } else {
                0.5
            };
            let theta = arc_start + t * (arc_end - arc_start) + random_between(rng, -0.08, 0.08);
            let radial = reef_span * random_between(rng, 0.88, 1.12);
            let z = (headland_z * 0.45 + radial * theta.sin()).clamp(-0.64, 0.64);
            let shore = coast_bend * (4.2 * z + phase).sin()
                + coast_harmonic * (9.3 * z + strata_phase).cos();
            let x = (shore - 0.24 - radial * theta.cos().abs() * 0.92).clamp(-0.72, -0.18);
            let rot = random_between(rng, 0.0, TAU);
            let (sin_rot, cos_rot) = rot.sin_cos();
            let taper = 1.0 - 0.34 * (t - 0.35).abs();
            *islet = OffshoreIslet {
                x,
                z,
                rx: random_between(rng, 0.052, 0.088) * taper,
                rz: random_between(rng, 0.072, 0.125) * taper,
                height: cliff_height * random_between(rng, 0.28, 0.52) * taper,
                cos_rot,
                sin_rot,
            };
        }

        Self {
            cliff_height,
            cliff_steps,
            coast_bend,
            coast_harmonic,
            headland_z,
            cove_z,
            cove_width,
            bench_width,
            reef_span,
            sea_stacks,
            island_count,
            islets,
            phase,
            strata_phase,
        }
    }

    fn coast_x(&self, z: f64) -> f64 {
        self.coast_bend * (4.2 * z + self.phase).sin()
            + self.coast_harmonic * (9.3 * z + self.strata_phase).cos()
    }

    fn cove_mask(&self, z: f64) -> f64 {
        band(z - self.cove_z, self.cove_width)
    }

    fn headland_promontory(&self, p: Point, face: f64) -> f64 {
        let spine_z = (p.z - self.headland_z + 0.10 * p.x).abs();
        (1.0 - smoothstep(0.09, 0.38, spine_z))
            * smoothstep(-0.48, -0.18, face)
            * (1.0 - smoothstep(0.36, 0.74, face))
    }

    fn sea_stack_eval(&self, p: Point) -> (f64, f64) {
        let mut stack_height = 0.0_f64;
        let mut stack_mask = 0.0_f64;
        for stack in &self.sea_stacks {
            let dx = p.x - stack.x;
            let dz = p.z - stack.z;
            let angle = dz.atan2(dx);
            let flutes = 1.0 + 0.11 * (6.0 * angle + stack.flute_phase).cos();
            let r = dx.hypot(dz) / (stack.radius * flutes);
            let core = 1.0 - smoothstep(0.42, 1.02, r);
            let crown = stepped(core, 3);
            let base_notch = band(r - 1.02, 0.20);
            let h = stack.height * (0.78 * core + 0.22 * crown) - 0.018 * base_notch;
            if h > stack_height {
                stack_height = h;
            }
            stack_mask = stack_mask.max(1.0 - smoothstep(0.75, 1.25, r));
        }
        (stack_height, stack_mask)
    }

    fn island_chain_eval(&self, p: Point) -> (f64, f64, f64) {
        let mut island_height = 0.0_f64;
        let mut island_mask = 0.0_f64;
        let mut shoal_link = 0.0_f64;
        let chain = &self.islets[..self.island_count];
        for islet in chain {
            let dx = p.x - islet.x;
            let dz = p.z - islet.z;
            let lx = dx * islet.cos_rot + dz * islet.sin_rot;
            let lz = -dx * islet.sin_rot + dz * islet.cos_rot;
            let r = (lx / islet.rx).hypot(lz / islet.rz);
            let body = 1.0 - smoothstep(0.32, 1.05, r);
            let terraced = 0.65 * body + 0.35 * stepped(body, 3);
            let apron = 1.0 - smoothstep(0.85, 1.55, r);
            island_height = island_height.max(islet.height * terraced + 0.022 * apron);
            island_mask = island_mask.max(1.0 - smoothstep(0.60, 1.12, r));
        }
        for pair in chain.windows(2) {
            let a = pair[0];
            let b = pair[1];
            let abx = b.x - a.x;
            let abz = b.z - a.z;
            let len_sq = abx * abx + abz * abz;
            if len_sq > 1.0e-8 {
                let t = (((p.x - a.x) * abx + (p.z - a.z) * abz) / len_sq).clamp(0.0, 1.0);
                let cx = a.x + t * abx;
                let cz = a.z + t * abz;
                let dist = (p.x - cx).hypot(p.z - cz);
                shoal_link = shoal_link.max(1.0 - smoothstep(0.028, 0.095, dist));
            }
        }
        (island_height, island_mask, shoal_link)
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Headlands, Reef, SeaCliffs, WaveCutPlatform};
        let shore_x = self.coast_x(p.z);
        let face = p.x - shore_x;
        let cove_along = self.cove_mask(p.z);
        let mut col = FormColumn::default();

        if features.contains(&SeaCliffs) {
            // The cliff amphitheater curves inland behind the sheltered cove beach.
            let cliff_face = face - 0.14 * cove_along;
            let base_rise = smoothstep(-0.022, 0.115, cliff_face);
            let bedded = stepped(smoothstep(-0.01, 0.36, cliff_face), self.cliff_steps);
            let upper_slope = 1.0 - 0.34 * smoothstep(0.28, 0.78, cliff_face);
            let flutes = 0.94 + 0.06 * (17.0 * p.z + self.strata_phase).cos();
            let tide_notch = band(cliff_face - 0.004, 0.044);
            let escarpment = (0.68 * base_rise + 0.32 * bedded) * upper_slope * flutes;
            col.add(
                SeaCliffs,
                self.cliff_height * (escarpment - 0.24 * tide_notch),
            );
        }

        if features.contains(&Headlands) {
            let promontory = self.headland_promontory(p, face);
            let promontory_stepped = 0.65 * promontory + 0.35 * stepped(promontory, 3);
            let cove_recess = cove_along * band(face + 0.02, 0.25);
            let (stack_h, stack_mask) = self.sea_stack_eval(p);
            col.add(
                Headlands,
                self.cliff_height * (0.68 * promontory_stepped - 0.29 * cove_recess) + stack_h,
            );
            if stack_mask > 0.25 {
                col.mark(Headlands, stack_h.abs().max(0.08 * stack_mask));
            }
        }

        if features.contains(&WaveCutPlatform) {
            // Flat intertidal abrasion bench seaward of the cliff toe with surge gullies.
            let bench_outer = -(self.bench_width + 0.16);
            let bench_apron = smoothstep(bench_outer - 0.14, bench_outer + 0.04, face)
                * (1.0 - smoothstep(-0.03, 0.04, face));
            let bench_tread = stepped(bench_apron, 2);
            let gullies = (0.5 + 0.5 * (24.0 * p.z + self.phase).cos()).powi(4);
            let rock_pools = (0.5 + 0.5 * (19.0 * p.x - 13.0 * p.z + self.strata_phase).sin())
                .powi(4)
                * bench_apron;

            // Sheltered cove shingle/sand beach slope and storm-shingle backshore berm.
            let cove_foreshore =
                cove_along * smoothstep(-0.28, -0.06, face) * (1.0 - smoothstep(0.12, 0.26, face));
            let beach_grade = smoothstep(-0.26, 0.16, face);
            let shingle_berm = cove_along * band(face - 0.06, 0.068);

            let platform_height = bench_apron * (0.056 + 0.018 * bench_tread - 0.026 * gullies)
                - 0.014 * rock_pools
                + cove_foreshore * (0.042 * beach_grade + 0.024 * shingle_berm)
                    * (1.0 - 0.35 * bench_apron);
            col.add(WaveCutPlatform, platform_height);

            // Preserve intertidal marine-sediment classification on the flat bench & cove beach.
            let wet_surface_mark = (0.075 * bench_apron).max(0.082 * cove_foreshore);
            if wet_surface_mark > 0.0 {
                col.mark(WaveCutPlatform, wet_surface_mark);
            }
        }

        if features.contains(&Reef) {
            // Outer barrier/atoll carbonate reef arc pierced by navigable tidal channels.
            let delta_z = p.z - self.headland_z * 0.65;
            let distance = ((face + 0.40) * 1.48).hypot(delta_z);
            let arc = band(distance - self.reef_span, 0.095);
            let outboard = 1.0 - smoothstep(-0.20, -0.06, face);
            let channels =
                0.22 + 0.78 * smoothstep(-0.58, 0.26, (14.5 * delta_z + self.phase).sin());
            let reef_arc_h = 0.092 * arc * outboard * channels;

            // Offshore island chain / archipelago islets and connecting shallow shoal bars.
            let (island_h, island_mask, shoal_link) = self.island_chain_eval(p);
            let chain_h = island_h + 0.032 * shoal_link * outboard;
            let total_reef = reef_arc_h.max(chain_h) + 0.28 * reef_arc_h.min(chain_h);
            col.add(Reef, total_reef);
            if island_mask > 0.2 {
                col.mark(Reef, total_reef.max(0.09 * island_mask));
            }
        }

        col
    }

    fn hydrology_hint(
        &self,
        p: Point,
        radius_m: f64,
        fade: f64,
        features: &[LandformFeature],
        dominant_feature: LandformFeature,
        surface_elevation_m: f64,
        sea_level_m: f64,
    ) -> CoastalHydrologyHint {
        use LandformFeature::{Headlands, Reef, SeaCliffs, WaveCutPlatform};
        let shore_x = self.coast_x(p.z);
        let face = p.x - shore_x;
        let cove_along = self.cove_mask(p.z);
        let cliff_face = face - 0.14 * cove_along;

        let promontory = if features.contains(&Headlands) {
            self.headland_promontory(p, face)
        } else {
            0.0
        };
        let (_, stack_mask) = if features.contains(&Headlands) {
            self.sea_stack_eval(p)
        } else {
            (0.0, 0.0)
        };
        let (_, island_mask, shoal_link) = if features.contains(&Reef) {
            self.island_chain_eval(p)
        } else {
            (0.0, 0.0, 0.0)
        };

        let delta_z = p.z - self.headland_z * 0.65;
        let reef_arc = if features.contains(&Reef) {
            let distance = ((face + 0.40) * 1.48).hypot(delta_z);
            band(distance - self.reef_span, 0.11) * (1.0 - smoothstep(-0.20, -0.06, face))
        } else {
            0.0
        };

        let cove_shelter_factor =
            (cove_along * band(face + 0.02, 0.30) * fade).clamp(0.0, 1.0);
        let wave_break_factor =
            (island_mask.max(stack_mask).max(0.85 * reef_arc).max(0.55 * shoal_link) * fade)
                .clamp(0.0, 1.0);

        let wave_cut_notch_strength = if features.contains(&SeaCliffs) {
            (band(cliff_face - 0.004, 0.052) * (1.0 - 0.65 * cove_shelter_factor) * fade)
                .clamp(0.0, 1.0)
        } else {
            0.0
        };

        let bench_outer = -(self.bench_width + 0.16);
        let bench_band = smoothstep(bench_outer - 0.12, bench_outer + 0.04, face)
            * (1.0 - smoothstep(-0.02, 0.06, face));
        let cove_swash = cove_along * band(face + 0.06, 0.18);
        let intertidal_band_weight = if features.contains(&WaveCutPlatform) {
            (bench_band.max(cove_swash) * fade).clamp(0.0, 1.0)
        } else {
            (0.55 * band(face + 0.08, 0.14) * fade).clamp(0.0, 1.0)
        };

        let cliff_spray = if features.contains(&SeaCliffs) {
            band(cliff_face - 0.05, 0.12) * (1.0 - 0.55 * cove_shelter_factor)
        } else {
            0.0
        };
        let headland_spray_intensity = ((0.92 * promontory
            + 0.85 * stack_mask
            + 0.65 * cliff_spray)
            * (1.0 - 0.50 * cove_shelter_factor)
            * fade)
            .clamp(0.0, 1.0);

        let tidal_half_range_m =
            (0.80 + 0.0045 * radius_m).clamp(0.85, 2.50) * (1.0 - 0.15 * cove_shelter_factor);
        let mean_tide_elevation_m = sea_level_m;
        let high_tide_elevation_m = sea_level_m + tidal_half_range_m;
        let low_tide_elevation_m = sea_level_m - tidal_half_range_m;

        let zone = if stack_mask >= 0.45 {
            CoastalZoneKind::SeaStack
        } else if island_mask >= 0.45 {
            CoastalZoneKind::IslandChain
        } else if reef_arc >= 0.40 || (face < bench_outer && dominant_feature == Reef) {
            CoastalZoneKind::OffshoreReef
        } else if wave_cut_notch_strength >= 0.48 {
            CoastalZoneKind::WaveCutNotch
        } else if cove_shelter_factor >= 0.42 && face < 0.16 {
            CoastalZoneKind::ShelteredCoveBeach
        } else if headland_spray_intensity >= 0.45 && promontory >= 0.35 {
            CoastalZoneKind::HeadlandSprayZone
        } else if intertidal_band_weight >= 0.42 {
            CoastalZoneKind::IntertidalBench
        } else if face > 0.02 && face < 0.24 && features.contains(&SeaCliffs) {
            CoastalZoneKind::SeaCliffFace
        } else if face >= 0.18 {
            CoastalZoneKind::CoastalUpland
        } else if dominant_feature == Reef {
            CoastalZoneKind::OffshoreReef
        } else {
            CoastalZoneKind::IntertidalBench
        };

        CoastalHydrologyHint {
            zone,
            shore_distance_m: face * radius_m,
            surface_elevation_m,
            mean_tide_elevation_m,
            high_tide_elevation_m,
            low_tide_elevation_m,
            wave_cut_notch_strength,
            intertidal_band_weight,
            headland_spray_intensity,
            cove_shelter_factor,
            wave_break_factor,
            feature: dominant_feature,
        }
    }
}

impl LandformInstance {
    /// Sample explicit coastal shoreline, wave-cut notch, intertidal band, and headland spray
    /// hydrology hints for a `Coastal` landform instance.
    pub(crate) fn coastal_hydrology_hint(
        &self,
        at_xz_m: [f64; 2],
        base_surface_m: f64,
        sea_level_m: f64,
    ) -> Option<CoastalHydrologyHint> {
        let Geometry::Coastal(coastal) = &self.geometry else {
            return None;
        };
        let sample = self.sample(at_xz_m)?;
        let radius_m = self.radius_m();
        let [center_x, center_z] = self.center_xz_m();
        let dx = (at_xz_m[0] - center_x) / radius_m;
        let dz = (at_xz_m[1] - center_z) / radius_m;
        let distance_sq = dx * dx + dz * dz;
        let fade = 1.0 - smootherstep(0.78, 1.0, distance_sq.sqrt());
        let local = Point {
            x: dx * self.cos_yaw + dz * self.sin_yaw,
            z: -dx * self.sin_yaw + dz * self.cos_yaw,
        };
        let surface_elevation_m = sample.surface_m(base_surface_m);
        Some(coastal.hydrology_hint(
            local,
            radius_m,
            fade,
            &self.data.profile.features,
            sample.feature,
            surface_elevation_m,
            sea_level_m,
        ))
    }

    /// JSON-serialized [`CoastalHydrologyHint`] bridge for external callers, sidecar exporters,
    /// and integration verification suites.
    pub fn coastal_hydrology_hint_json(
        &self,
        at_xz_m: [f64; 2],
        base_surface_m: f64,
        sea_level_m: f64,
    ) -> Option<serde_json::Value> {
        let hint = self.coastal_hydrology_hint(at_xz_m, base_surface_m, sea_level_m)?;
        serde_json::to_value(hint).ok()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::world_gen::landforms::LandformCatalog;

    fn coastal_instance(seed: u64) -> LandformInstance {
        let catalog = LandformCatalog::from_json_str(
            r#"{
                "schemaVersion": 1,
                "entries": [{
                    "assetId": "unit_coastal_full",
                    "scaleSemantic": "landform_prototype",
                    "previewOnlyMesh": true,
                    "reviewStatus": "reviewed",
                    "generator": "coastal",
                    "features": ["sea_cliffs", "headlands", "wave_cut_platform", "reef"],
                    "worldShape": { "diameterM": [420.0, 420.0] },
                    "materialProfile": "marine_granite",
                    "ecologyProfile": "tidal_reef_bay"
                }]
            }"#,
        )
        .unwrap();
        catalog
            .recipe("unit_coastal_full")
            .unwrap()
            .instantiate(seed, [0.0, 0.0])
            .unwrap()
    }

    fn local_to_world(inst: &LandformInstance, x: f64, z: f64) -> [f64; 2] {
        let [cx, cz] = inst.center_xz_m();
        let r = inst.diameter_m() * 0.5;
        let (sin, cos) = inst.yaw_rad().sin_cos();
        [cx + r * (cos * x - sin * z), cz + r * (sin * x + cos * z)]
    }

    #[test]
    fn coastal_hydrology_hint_covers_notch_intertidal_and_spray_zones() {
        let inst = coastal_instance(17);
        let mut max_notch = 0.0_f64;
        let mut max_intertidal = 0.0_f64;
        let mut max_spray = 0.0_f64;
        let mut max_cove = 0.0_f64;
        let mut max_wave_break = 0.0_f64;

        for iz in -18..=18 {
            for ix in -18..=18 {
                let lx = f64::from(ix) * 0.045;
                let lz = f64::from(iz) * 0.045;
                if lx * lx + lz * lz >= 0.95 {
                    continue;
                }
                let pt = local_to_world(&inst, lx, lz);
                if let Some(hint) = inst.coastal_hydrology_hint(pt, 4.0, 0.0) {
                    assert!(hint.low_tide_elevation_m < hint.mean_tide_elevation_m);
                    assert!(hint.mean_tide_elevation_m < hint.high_tide_elevation_m);
                    max_notch = max_notch.max(hint.wave_cut_notch_strength);
                    max_intertidal = max_intertidal.max(hint.intertidal_band_weight);
                    max_spray = max_spray.max(hint.headland_spray_intensity);
                    max_cove = max_cove.max(hint.cove_shelter_factor);
                    max_wave_break = max_wave_break.max(hint.wave_break_factor);
                }
            }
        }

        assert!(max_notch > 0.60, "expected strong wave-cut notch, got {max_notch}");
        assert!(
            max_intertidal > 0.65,
            "expected flat intertidal wave-cut bench, got {max_intertidal}"
        );
        assert!(
            max_spray > 0.55,
            "expected exposed headland spray zone, got {max_spray}"
        );
        assert!(
            max_cove > 0.55,
            "expected sheltered cove shingle/sand beach, got {max_cove}"
        );
        assert!(
            max_wave_break > 0.65,
            "expected offshore island chain / sea stack wave-break, got {max_wave_break}"
        );
    }
}
