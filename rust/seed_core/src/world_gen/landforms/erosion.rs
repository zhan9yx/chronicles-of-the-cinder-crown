use super::{
    random_between, smoothstep, stepped, FormColumn, LandformFeature, Point, SeedRng, TAU,
};

#[derive(Debug, Clone)]
pub(super) struct Erosion {
    meander: f64,
    incision: f64,
    half_width: f64,
    block_width: f64,
    mesa_height: f64,
    phase: f64,
}

impl Erosion {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            meander: random_between(rng, 0.10, 0.22),
            incision: random_between(rng, 0.25, 0.48),
            half_width: random_between(rng, 0.17, 0.28),
            block_width: random_between(rng, 0.23, 0.36),
            mesa_height: random_between(rng, 0.25, 0.43),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Canyon, Mesa, Strata, Tributaries};
        let centerline = self.meander * (5.5 * p.x + self.phase).sin() + 0.11 * p.x;
        let across = p.z - centerline;
        let width = self.half_width * (0.85 + 0.15 * (7.0 * p.x + self.phase).cos());
        let wall = smoothstep(width * 0.20, width, across.abs());
        let longitudinal = 0.83 + 0.17 * p.x;
        let mut col = FormColumn::default();

        if features.contains(&Canyon) {
            col.add(Canyon, -self.incision * longitudinal * (1.0 - wall));
        }
        if features.contains(&Tributaries) {
            let mut tributary: f64 = 0.0;
            for (side, junction) in [(-1.0, -0.25), (1.0, 0.27)] {
                let upstream = (p.x - junction) * side;
                let branch = side * upstream.max(0.0) * 0.91
                    - self.meander * 0.3 * (9.0 * upstream + self.phase).sin();
                let channel = 1.0 - smoothstep(0.016, 0.090, (across - branch).abs());
                tributary = tributary.max(smoothstep(-0.05, 0.09, upstream) * channel);
            }
            col.add(
                Tributaries,
                -0.74 * self.incision * tributary * (0.20 + 0.80 * wall),
            );
        }
        if features.contains(&Strata) {
            let terrace = 1.0 - smoothstep(width, width * 2.2, across.abs());
            let tiers = stepped(wall, 5);
            col.add(
                Strata,
                self.incision * terrace * (0.16 * tiers + 0.65 * (tiers - wall)),
            );
        }
        if features.contains(&Mesa) {
            // A caprock bench over softer talus, with broad rectangular rather than radial form.
            let x = (p.x + 0.11 + 0.035 * (12.0 * p.z + self.phase).sin()).abs();
            let z = (p.z - 0.31 + 0.06 * (7.0 * p.x + self.phase).cos()).abs();
            let block = (x / self.block_width).powi(4) + (z / 0.30).powi(4);
            let cap = 1.0 - smoothstep(0.54, 1.05, block);
            let talus = 1.0 - smoothstep(0.54, 3.50, block);
            col.add(
                Mesa,
                self.mesa_height * (0.76 * cap + 0.24 * stepped(talus, 3)),
            );
        }
        col
    }
}
