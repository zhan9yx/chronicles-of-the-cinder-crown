use super::{band, random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Volcanic {
    cone_height: f64,
    flank_exponent: f64,
    summit_shift: f64,
    caldera_radius: f64,
    flow_warp: f64,
    phase: f64,
}

impl Volcanic {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            cone_height: random_between(rng, 0.60, 0.95),
            flank_exponent: random_between(rng, 1.38, 2.15),
            summit_shift: random_between(rng, -0.23, -0.08),
            caldera_radius: random_between(rng, 0.19, 0.32),
            flow_warp: random_between(rng, 0.12, 0.23),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Caldera, Cone, LavaFlow};
        let u = p.x - self.summit_shift;
        let angle = p.z.atan2(u);
        let r = u.hypot(p.z * 1.15);
        let mut col = FormColumn::default();

        if features.contains(&Cone) {
            let spine = (0.82 + 0.09 * (5.0 * angle + self.phase).cos()) * (1.0 - 0.22 * u);
            let flank = (1.0 - r / spine).max(0.0).powf(self.flank_exponent);
            col.add(Cone, self.cone_height * flank);
        }
        if features.contains(&Caldera) {
            let wall = 1.0 - smoothstep(self.caldera_radius * 0.50, self.caldera_radius, r);
            let resurgent_dome = 1.0 - smoothstep(0.02, 0.15, (u + 0.11).hypot(p.z - 0.03));
            col.add(
                Caldera,
                self.cone_height * (-0.78 * wall + 0.12 * resurgent_dome),
            );
        }
        if features.contains(&LavaFlow) {
            let run = smoothstep(0.02, 0.18, u) * (1.0 - smoothstep(0.86, 1.12, u));
            let curve = self.flow_warp * ((5.2 * u + self.phase).sin() - self.phase.sin());
            let across = (p.z - curve).abs();
            let width = (0.045 + 0.13 * u).max(0.02);
            let lobe = 1.0 - smoothstep(0.67 * width, width, across);
            let levee = band(across - width * 0.80, width * 0.29);
            let folds = 0.84 + 0.16 * (56.0 * (u + across * across) + self.phase).cos();
            col.add(LavaFlow, run * (0.105 * lobe * folds + 0.042 * levee));
        }
        col
    }
}
