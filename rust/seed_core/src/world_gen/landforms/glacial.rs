use super::{band, random_between, smoothstep, FormColumn, LandformFeature, Point, SeedRng, TAU};

#[derive(Debug, Clone)]
pub(super) struct Glacial {
    valley_depth: f64,
    valley_width: f64,
    head: f64,
    terminus_x: f64,
    bend: f64,
    bend_freq: f64,
    cirque_depth: f64,
    arete_height: f64,
    arete_spread: f64,
    moraine_height: f64,
    crevasse_amp: f64,
    striation_amp: f64,
    phase: f64,
    phase2: f64,
}

impl Glacial {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        Self {
            valley_depth: random_between(rng, 0.28, 0.50),
            valley_width: random_between(rng, 0.36, 0.52),
            head: random_between(rng, -0.56, -0.40),
            terminus_x: random_between(rng, 0.32, 0.48),
            bend: random_between(rng, 0.06, 0.17),
            bend_freq: random_between(rng, 2.9, 4.3),
            cirque_depth: random_between(rng, 0.46, 0.62),
            arete_height: random_between(rng, 0.22, 0.36),
            arete_spread: random_between(rng, 0.36, 0.56),
            moraine_height: random_between(rng, 0.135, 0.205),
            crevasse_amp: random_between(rng, 0.018, 0.034),
            striation_amp: random_between(rng, 0.008, 0.016),
            phase: random_between(rng, 0.0, TAU),
            phase2: random_between(rng, 0.0, TAU),
        }
    }

    fn axis_z(&self, x: f64) -> f64 {
        self.bend * (self.bend_freq * x + self.phase).sin()
    }

    /// Sharp knife-edge ridge profile with steep concave couloir flanks and crisp arête crest.
    fn knife_ridge(distance: f64, half_width: f64) -> f64 {
        let u = (distance.abs() / half_width).clamp(0.0, 1.0);
        // Steep triangular ridge softened smoothly right at the crest (`u ~ 0`) to remain C1.
        let softened = (u * u + 0.008).sqrt() - 0.008_f64.sqrt();
        (1.0 - softened.min(1.0)).powf(1.85)
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Cirque, Moraines, Trough};

        let axis_z = self.axis_z(p.x);
        let across = p.z - axis_z;
        // Trough widens slightly down-valley toward the ablation terminus.
        let down_valley = smoothstep(self.head, self.terminus_x, p.x);
        let local_width = self.valley_width * (0.86 + 0.16 * down_valley);
        let rel_w = across.abs() / local_width;

        let mut col = FormColumn::default();

        if features.contains(&Trough) {
            // 1. True parabolic U-shaped glacial trough:
            //    Broad, flat floor for `rel_w < 0.42`, steep parabolic walls (`rel_w^2.8`) rising
            //    sharply to truncated glacial trimline shoulders at `rel_w ~ 1.04`.
            let u_clamped = rel_w.clamp(0.0, 1.08) / 1.08;
            let parabolic_floor = 1.0 - smoothstep(0.0, 1.0, u_clamped.powf(2.8));

            let head_onset = smoothstep(self.head - 0.24, self.head + 0.10, p.x);
            let ice_zone = head_onset * (1.0 - smoothstep(self.terminus_x - 0.16, self.terminus_x + 0.08, p.x));

            // 2. Meltwater outwash valley floor downstream of the glacier terminus:
            //    Wider, shallower braided sandur plain with incised meltwater rills.
            let outwash_zone = smoothstep(self.terminus_x - 0.10, self.terminus_x + 0.16, p.x)
                * (1.0 - smoothstep(0.76, 0.98, p.x));
            let outwash_floor = 1.0 - smoothstep(0.45, 1.28, rel_w);
            let braid_a = (15.0 * across + 4.2 * p.x + self.phase2).sin();
            let braid_b = (23.0 * across - 3.4 * p.x + self.phase).sin();
            let meltwater_rills = -0.022 * outwash_zone * outwash_floor * (0.5 + 0.5 * (braid_a * braid_b));
            let central_outwash_channel =
                -0.030 * outwash_zone * band(across + 0.03 * (9.0 * p.x + self.phase).sin(), 0.085);

            // 3. Glacial trimline shoulders / hanging bench flanks along upper trough walls.
            let shoulders = band(rel_w - 1.05, 0.24) * head_onset * (1.0 - 0.65 * outwash_zone);

            // 4. Transverse chevron crevasse gashes & longitudinal bedrock striations inside ice zone.
            let scour_floor_mask = ice_zone * (1.0 - smoothstep(0.55, 0.88, rel_w));
            let chevron_phase = 19.0 * (p.x + 0.18 * across * across) + self.phase;
            let crevasse_trough = 1.0 - smoothstep(0.0, 0.26, chevron_phase.sin().abs());
            let icefall_band = smoothstep(self.head + 0.06, self.head + 0.24, p.x)
                * (1.0 - smoothstep(self.terminus_x - 0.16, self.terminus_x, p.x));
            let crevasse_cut = -self.crevasse_amp * scour_floor_mask * icefall_band * crevasse_trough;

            let striations = self.striation_amp
                * scour_floor_mask
                * (28.0 * across + 2.4 * (5.5 * p.x + self.phase2).sin()).cos();

            let trough_cut = -self.valley_depth * (ice_zone * parabolic_floor + 0.24 * outwash_zone * outwash_floor);
            let shoulder_lift = self.valley_depth * 0.19 * shoulders;

            col.add(
                Trough,
                trough_cut + shoulder_lift + crevasse_cut + striations + meltwater_rills + central_outwash_channel,
            );
        }

        if features.contains(&Cirque) {
            let head_x = p.x - self.head;
            let head_z = p.z - self.axis_z(self.head);
            let r = (1.15 * head_x).hypot(1.32 * head_z);

            // 1. Over-deepened headwall cirque amphitheater bowl (tarn basin).
            let bowl = 1.0 - smoothstep(0.05, 0.30, r);

            // 2. Steep headwall amphitheater rim arc + pyramidal horn summit behind the cirque.
            let upstream_arc = 1.0 - smoothstep(-0.14, 0.09, head_x);
            let headwall_arete = Self::knife_ridge(r - 0.35, 0.12) * upstream_arc;
            let horn_peak = Self::knife_ridge((head_x + 0.31).hypot(head_z * 1.25), 0.18);

            // 3. Paired flanking knife-edge arête ridges extending down-valley along both cirque walls.
            let flank_span = smoothstep(-0.08, 0.10, head_x) * (1.0 - smoothstep(0.32, 0.74, head_x));
            let expected_z = 0.26 + self.arete_spread * head_x.max(0.0);
            let gendarme_serration =
                0.84 + 0.16 * (16.0 * head_x + self.phase2).cos();
            let lateral_aretes = Self::knife_ridge(head_z.abs() - expected_z, 0.135)
                * flank_span
                * gendarme_serration;

            let ridge_relief =
                self.arete_height * (0.85 * headwall_arete + 0.45 * horn_peak + 0.78 * lateral_aretes);
            let bowl_cut = -self.valley_depth * self.cirque_depth * bowl;

            col.add(Cirque, ridge_relief + bowl_cut);
        }

        if features.contains(&Moraines) {
            let valley_reach = 1.0 - smoothstep(0.92, 1.24, rel_w);
            // Curved crescentic geometry: convex down-valley in the center, sweeping up-valley at walls.
            let crescent = p.x + 0.36 * (rel_w * rel_w) * local_width;
            let hummock = 0.84 + 0.16 * (18.0 * across + self.phase).cos() * (11.0 * p.x + self.phase2).cos();

            // 1. Curved terminal moraine debris ridge with steeper ice-contact proximal slope,
            //    gentler distal apron, and partial central meltwater breach.
            let term_dist = crescent - self.terminus_x;
            let term_hw = if term_dist < 0.0 { 0.082 } else { 0.125 };
            let meltwater_breach = 1.0 - 0.34 * band(across, 0.058);
            let terminal = band(term_dist, term_hw) * valley_reach * hummock * meltwater_breach;

            // 2. Inner curved recessional moraine arc marking a glacier retreat stillstand.
            let recessional_x = self.terminus_x - 0.22;
            let recessional = band(crescent - recessional_x, 0.062)
                * (1.0 - smoothstep(0.84, 1.12, rel_w))
                * hummock;

            // 3. Paired lateral moraine debris ridges hugging the inner trough flanks and curving
            //    smoothly into the terminal moraine wings.
            let lateral_span = smoothstep(self.head + 0.02, self.head + 0.28, p.x)
                * (1.0 - smoothstep(self.terminus_x - 0.04, self.terminus_x + 0.16, crescent));
            let lateral = band(rel_w - 0.88, 0.105) * lateral_span * hummock;

            // 4. Low distal outwash gravel apron sloping away beyond the terminal moraine.
            let distal_apron = smoothstep(self.terminus_x + 0.01, self.terminus_x + 0.12, crescent)
                * (1.0 - smoothstep(self.terminus_x + 0.12, self.terminus_x + 0.36, crescent))
                * valley_reach;

            col.add(
                Moraines,
                self.moraine_height * (1.00 * terminal + 0.54 * recessional + 0.58 * lateral + 0.18 * distal_apron),
            );
        }

        col
    }
}
