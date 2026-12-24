use super::{band, random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Glacial {
    valley_depth: f64,
    valley_width: f64,
    head: f64,
    bend: f64,
    phase: f64,
}

impl Glacial {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            valley_depth: random_between(rng, 0.28, 0.50),
            valley_width: random_between(rng, 0.40, 0.57),
            head: random_between(rng, -0.57, -0.40),
            bend: random_between(rng, 0.07, 0.18),
            phase: random_between(rng, 0.0, TAU),
        }
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Cirque, Moraines, Trough};
        let across = p.z - self.bend * (3.6 * p.x + self.phase).sin();
        let relative_width = across.abs() / self.valley_width;
        let mut col = FormColumn::default();

        if features.contains(&Trough) {
            let floor = 1.0 - smoothstep(0.34, 1.10, relative_width.powi(2));
            let mouth = smoothstep(self.head - 0.29, self.head + 0.12, p.x)
                * (1.0 - 0.57 * smoothstep(0.26, 0.89, p.x));
            let shoulders = band(relative_width - 1.01, 0.28);
            col.add(
                Trough,
                self.valley_depth * mouth * (0.18 * shoulders - floor),
            );
        }
        if features.contains(&Cirque) {
            let head_x = p.x - self.head;
            let r = (1.12 * head_x).hypot(1.35 * across);
            let bowl = 1.0 - smoothstep(0.06, 0.33, r);
            let headwall = band(r - 0.36, 0.13) * (1.0 - smoothstep(-0.18, 0.06, head_x));
            col.add(Cirque, self.valley_depth * (0.42 * headwall - 0.53 * bowl));
        }
        if features.contains(&Moraines) {
            let reach = 1.0 - smoothstep(0.94, 1.25, relative_width);
            let crescent = p.x + 0.34 * across * across;
            let end = band(crescent - 0.43, 0.083);
            let retreat = band(crescent - 0.19, 0.058);
            let lateral = band(relative_width - 0.88, 0.075)
                * smoothstep(self.head - 0.03, self.head + 0.34, p.x)
                * (1.0 - smoothstep(0.32, 0.62, p.x));
            col.add(
                Moraines,
                reach * (0.126 * end + 0.071 * retreat) + 0.069 * lateral,
            );
        }
        col
    }
}
