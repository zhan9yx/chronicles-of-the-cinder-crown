use super::{
    band, random_between, smoothstep, stepped, FormColumn, LandformFeature, Point, SeedRng, TAU,
};

#[derive(Debug, Clone)]
pub(super) struct Hydrothermal {
    rise: f64,
    levels: u32,
    basin_span: f64,
    vent_z: f64,
    phase: f64,
}

impl Hydrothermal {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            rise: random_between(rng, 0.16, 0.35),
            levels: rng.range_i32(4, 7) as u32,
            basin_span: random_between(rng, 0.13, 0.21),
            vent_z: random_between(rng, -0.26, 0.26),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Pools, Terraces, Vents};
        let grade = 0.58 - 0.64 * p.x + 0.18 * p.z * p.z + 0.038 * (8.0 * p.z + self.phase).sin();
        let fan = 1.0 - smoothstep(0.27, 0.72, p.z.abs() - 0.29 * p.x);
        let mut col = FormColumn::default();

        if features.contains(&Terraces) {
            let shelves = stepped(grade, self.levels);
            col.add(Terraces, self.rise * fan * shelves);
        }
        if features.contains(&Pools) {
            // Each basin is dry terrain with a closed lip. Hydrology owns any filling.
            for (x, z, size) in [(-0.42, 0.03, 0.81), (-0.08, -0.12, 1.0), (0.31, 0.17, 1.22)] {
                let r = (p.x - x).hypot((p.z - z) * 0.73) / (self.basin_span * size);
                let floor = 1.0 - smoothstep(0.51, 0.92, r);
                let rim = band(r - 0.96, 0.28);
                col.add(Pools, 0.047 * rim - 0.102 * floor);
            }
        }
        if features.contains(&Vents) {
            for (x, z, width) in [
                (-0.57, self.vent_z, 0.09),
                (-0.26, self.vent_z + 0.31, 0.067),
            ] {
                let r = (p.x - x).hypot(p.z - z) / width;
                let chimney = (1.0 - smoothstep(0.19, 1.55, r)) * smoothstep(0.0, 0.38, r);
                let bore = 1.0 - smoothstep(0.11, 0.25, r);
                col.add(Vents, 0.15 * chimney - 0.076 * bore);
            }
        }
        col
    }
}
