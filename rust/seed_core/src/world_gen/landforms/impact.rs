use super::{band, random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Impact {
    oval: f64,
    rim_radius: f64,
    floor_depth: f64,
    rim_height: f64,
    phase: f64,
}

impl Impact {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            oval: random_between(rng, 0.79, 0.97),
            rim_radius: random_between(rng, 0.58, 0.72),
            floor_depth: random_between(rng, 0.17, 0.28),
            rim_height: random_between(rng, 0.075, 0.14),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{CraterFloor, Ejecta, RaisedRim};
        let distance = p.x.hypot(p.z / self.oval);
        let azimuth = (p.z / self.oval).atan2(p.x);
        let roughness = 1.0
            + 0.095 * (3.0 * azimuth + self.phase).sin()
            + 0.045 * (7.0 * azimuth - self.phase).cos();
        let r = distance / (self.rim_radius * roughness);
        let mut col = FormColumn::default();

        if features.contains(&CraterFloor) {
            let floor = 1.0 - smoothstep(0.28, 0.98, r);
            let floor_relief =
                1.0 + 0.07 * (14.0 * p.x + self.phase).cos() * (12.0 * p.z - self.phase).cos();
            col.add(CraterFloor, -self.floor_depth * floor * floor_relief);
        }
        if features.contains(&RaisedRim) {
            let crown = band(r - 1.0, 0.26);
            let slump = band(r - 1.14, 0.37);
            col.add(RaisedRim, self.rim_height * (0.77 * crown + 0.23 * slump));
        }
        if features.contains(&Ejecta) {
            let blanket = smoothstep(1.02, 1.14, r) * (1.0 - smoothstep(1.14, 1.65, r));
            let rays = (0.5 + 0.5 * (11.0 * azimuth + self.phase).cos()).powi(4);
            col.add(Ejecta, blanket * (0.013 + 0.045 * rays));
        }
        col
    }
}
