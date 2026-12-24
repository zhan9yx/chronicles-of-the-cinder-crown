use super::{band, random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Coastal {
    cliff_height: f64,
    coast_bend: f64,
    headland_z: f64,
    reef_span: f64,
    phase: f64,
}

impl Coastal {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            cliff_height: random_between(rng, 0.16, 0.34),
            coast_bend: random_between(rng, 0.09, 0.22),
            headland_z: random_between(rng, -0.26, 0.21),
            reef_span: random_between(rng, 0.28, 0.41),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Headlands, Reef, SeaCliffs, WaveCutPlatform};
        let coast = self.coast_bend * (4.7 * p.z + self.phase).sin();
        let face = p.x - coast;
        let mut col = FormColumn::default();

        if features.contains(&SeaCliffs) {
            let land = smoothstep(-0.025, 0.085, face);
            let upper_slope = 1.0 - 0.48 * smoothstep(0.13, 0.70, face);
            let tide_notch = band(face - 0.01, 0.055);
            col.add(
                SeaCliffs,
                self.cliff_height * (land * upper_slope - 0.23 * tide_notch),
            );
        }
        if features.contains(&Headlands) {
            let spine_z = (p.z - self.headland_z + 0.12 * p.x).abs();
            let promontory = (1.0 - smoothstep(0.11, 0.42, spine_z))
                * smoothstep(-0.50, -0.22, face)
                * (1.0 - smoothstep(0.33, 0.73, face));
            let adjacent_cove = band(p.z - self.headland_z - 0.40, 0.20) * band(face + 0.03, 0.28);
            col.add(
                Headlands,
                self.cliff_height * (0.64 * promontory - 0.31 * adjacent_cove),
            );
        }
        if features.contains(&WaveCutPlatform) {
            let apron = smoothstep(-0.46, -0.30, face) * (1.0 - smoothstep(-0.08, 0.02, face));
            let gullies = (0.5 + 0.5 * (23.0 * p.z + self.phase).cos()).powi(4);
            col.add(WaveCutPlatform, apron * (0.073 - 0.032 * gullies));
        }
        if features.contains(&Reef) {
            let delta_z = p.z - self.headland_z;
            let distance = ((face + 0.42) * 1.60).hypot(delta_z);
            let arc = band(distance - self.reef_span, 0.099);
            let outboard = 1.0 - smoothstep(-0.23, -0.08, face);
            let openings =
                0.25 + 0.75 * smoothstep(-0.64, 0.24, (15.0 * delta_z + self.phase).sin());
            col.add(Reef, 0.104 * arc * outboard * openings);
        }
        col
    }
}
