use super::{random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Karst {
    towers: [Point; 4],
    sink_depth: f64,
    passage_width: f64,
    phase: f64,
}

impl Karst {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let towers = std::array::from_fn(|i| {
            let angle = (i as f64 + random_between(rng, -0.23, 0.23)) * TAU / 4.0;
            let radius = random_between(rng, 0.32, 0.61);
            Point {
                x: radius * angle.cos(),
                z: radius * angle.sin(),
            }
        });
        Self {
            towers,
            sink_depth: random_between(rng, 0.12, 0.25),
            passage_width: random_between(rng, 0.10, 0.16),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    fn passage_center(&self, x: f64) -> f64 {
        0.17 * (4.7 * x + self.phase).sin() + 0.06 * (10.0 * x).sin()
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Caves, Sinkholes, Towers};
        let mut col = FormColumn::default();
        let mut sink_strength: f64 = 0.0;

        if features.contains(&Towers) {
            let mut skyline: f64 = 0.0;
            for (i, tower) in self.towers.iter().enumerate() {
                let dx = p.x - tower.x;
                let dz = p.z - tower.z;
                let angle = dz.atan2(dx);
                let flutes = 1.0 + 0.13 * (5.0 * angle + self.phase).cos();
                let r = dx.hypot(1.19 * dz) / flutes;
                let wall = 1.0 - smoothstep(0.055, 0.175, r);
                let rubble = 1.0 - smoothstep(0.118, 0.267, r);
                let height = 0.20 + 0.08 * i as f64;
                skyline = skyline.max(height * (0.83 * wall + 0.17 * rubble));
            }
            col.add(Towers, skyline);
        }
        if features.contains(&Sinkholes) {
            for (x, z, radius) in [
                (-0.25, self.passage_center(-0.25), 0.22),
                (0.25, 0.27, 0.16),
                (0.52, -0.25, 0.13),
            ] {
                let r = (p.x - x).hypot((p.z - z) * 1.28);
                sink_strength = sink_strength.max(1.0 - smoothstep(radius * 0.18, radius, r));
            }
            col.add(Sinkholes, -self.sink_depth * sink_strength);
        }
        if features.contains(&Caves) {
            let across = (p.z - self.passage_center(p.x)) / self.passage_width;
            let end_cap = 1.0 - smoothstep(0.52, 0.86, p.x.abs());
            let half_height = (1.0 - across * across).max(0.0).sqrt() * 0.062 * end_cap;
            // The deeper doline opens a skylight where it meets the winding dissolution tube.
            let depth = 0.103 + 0.019 * (7.0 * p.x + self.phase).cos()
                - 0.105 * smoothstep(0.55, 0.96, sink_strength);
            col.carve(Caves, depth, half_height);
        }
        col
    }
}
