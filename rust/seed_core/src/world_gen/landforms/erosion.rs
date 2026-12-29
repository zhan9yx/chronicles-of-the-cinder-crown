use super::{
    band, random_between, smoothstep, stepped, FormColumn, LandformFeature, Point, SeedRng, TAU,
};

#[derive(Debug, Clone, Copy)]
struct TributaryBranch {
    /// Longitudinal junction along the parent channel (`x` in local radii).
    junction_x: f64,
    /// Lateral junction offset in local radii (computed on main trunk or parent tributary).
    junction_z: f64,
    /// Unit vector pointing upstream along the tributary axis.
    dir_x: f64,
    dir_z: f64,
    /// Maximum upstream reach of the branch in local radii.
    length: f64,
    /// Half-width at the confluence in local radii.
    half_width: f64,
    /// Relative depth factor (first-order deeper than second-order sub-tributaries).
    depth_scale: f64,
    /// Sinuous meander amplitude and phase along the tributary axis.
    wiggle_amp: f64,
    wiggle_phase: f64,
}

impl TributaryBranch {
    /// Returns channel carving intensity in `[0.0, 1.0]` and normalized bank wall progress.
    fn eval(&self, p: Point) -> (f64, f64) {
        let dx = p.x - self.junction_x;
        let dz = p.z - self.junction_z;
        // Distance upstream along the tributary axis.
        let s = dx * self.dir_x + dz * self.dir_z;
        if s < -0.06 || s > self.length + 0.08 {
            return (0.0, 1.0);
        }
        // Perpendicular offset relative to sinuous tributary thalweg.
        let perp = -dx * self.dir_z + dz * self.dir_x;
        let wiggle = self.wiggle_amp * (10.5 * s + self.wiggle_phase).sin() * smoothstep(0.0, 0.14, s);
        let d = (perp - wiggle).abs();

        // Channel narrows and shallows upstream toward its headwater divide.
        let progress = (s / self.length).clamp(0.0, 1.0);
        let local_hw = self.half_width * (1.0 - 0.58 * progress).max(0.016);
        let entry = smoothstep(-0.045, 0.065, s);
        let head_taper = 1.0 - smoothstep(0.55 * self.length, self.length, s);
        let wall = smoothstep(local_hw * 0.18, local_hw, d);
        let cut = entry * head_taper * (1.0 - wall) * self.depth_scale;
        (cut, wall)
    }
}

#[derive(Debug, Clone)]
pub(super) struct Erosion {
    meander: f64,
    meander_freq: f64,
    drift: f64,
    incision: f64,
    half_width: f64,
    mouth_x: f64,
    fan_height: f64,
    fan_spread: f64,
    bench_height: f64,
    strata_levels: u32,
    strata_dip_x: f64,
    strata_dip_z: f64,
    tributaries: [TributaryBranch; 4],
    block_width: f64,
    block_depth: f64,
    mesa_height: f64,
    mesa_center: Point,
    butte_center: Point,
    phase: f64,
    phase2: f64,
}

impl Erosion {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let meander = random_between(rng, 0.09, 0.20);
        let meander_freq = random_between(rng, 4.4, 6.4);
        let drift = random_between(rng, -0.11, 0.11);
        let incision = random_between(rng, 0.26, 0.46);
        let half_width = random_between(rng, 0.15, 0.25);
        let mouth_x = random_between(rng, 0.24, 0.40);
        let fan_height = random_between(rng, 0.055, 0.115);
        let fan_spread = random_between(rng, 0.60, 0.92);
        let bench_height = random_between(rng, 0.032, 0.064);
        let strata_levels = 5 + (rng.next_u64() % 4) as u32;
        let strata_dip_x = random_between(rng, -0.05, 0.06);
        let strata_dip_z = random_between(rng, -0.04, 0.05);
        let block_width = random_between(rng, 0.21, 0.33);
        let block_depth = random_between(rng, 0.20, 0.30);
        let mesa_height = random_between(rng, 0.26, 0.44);
        let phase = random_between(rng, 0.0, TAU);
        let phase2 = random_between(rng, 0.0, TAU);

        let centerline_at = |x: f64| {
            meander * (meander_freq * x + phase).sin()
                + 0.045 * meander * (2.0 * meander_freq * x + phase2).sin()
                + drift * x
        };

        // Build a dendritic network: 2 primary (1st-order) tributaries joining the main incised
        // canyon at acute downstream confluence angles, plus 2 secondary (2nd-order) sub-branches
        // converging into the primary tributaries from further upslope.
        let j1_x = random_between(rng, -0.34, -0.14);
        let j1_z = centerline_at(j1_x);
        let a1 = random_between(rng, 0.58, 0.92); // radians from -x toward -z
        let p1_dx = -a1.cos();
        let p1_dz = -a1.sin();
        let p1_len = random_between(rng, 0.46, 0.62);
        let p1_hw = random_between(rng, 0.068, 0.098);
        let p1_wiggle = random_between(rng, 0.020, 0.042);
        let p1_phase = random_between(rng, 0.0, TAU);

        let j2_x = random_between(rng, -0.06, 0.16);
        let j2_z = centerline_at(j2_x);
        let a2 = random_between(rng, 0.58, 0.94); // radians from -x toward +z
        let p2_dx = -a2.cos();
        let p2_dz = a2.sin();
        let p2_len = random_between(rng, 0.44, 0.60);
        let p2_hw = random_between(rng, 0.066, 0.096);
        let p2_wiggle = random_between(rng, 0.020, 0.042);
        let p2_phase = random_between(rng, 0.0, TAU);

        // Secondary branch 1 bifurcating off primary tributary 1 at ~45% upstream reach.
        let s1_t = random_between(rng, 0.20, 0.30);
        let s1_jx = j1_x + p1_dx * s1_t;
        let s1_jz = j1_z + p1_dz * s1_t;
        let s1_ang = a1 + random_between(rng, 0.38, 0.64);
        let s1_branch = TributaryBranch {
            junction_x: s1_jx,
            junction_z: s1_jz,
            dir_x: -s1_ang.cos(),
            dir_z: -s1_ang.sin(),
            length: random_between(rng, 0.24, 0.36),
            half_width: p1_hw * 0.66,
            depth_scale: 0.64,
            wiggle_amp: random_between(rng, 0.012, 0.026),
            wiggle_phase: random_between(rng, 0.0, TAU),
        };

        // Secondary branch 2 bifurcating off primary tributary 2 at ~45% upstream reach.
        let s2_t = random_between(rng, 0.18, 0.28);
        let s2_jx = j2_x + p2_dx * s2_t;
        let s2_jz = j2_z + p2_dz * s2_t;
        let s2_ang = a2 - random_between(rng, 0.34, 0.58);
        let s2_branch = TributaryBranch {
            junction_x: s2_jx,
            junction_z: s2_jz,
            dir_x: -s2_ang.cos(),
            dir_z: s2_ang.sin(),
            length: random_between(rng, 0.24, 0.35),
            half_width: p2_hw * 0.66,
            depth_scale: 0.62,
            wiggle_amp: random_between(rng, 0.012, 0.026),
            wiggle_phase: random_between(rng, 0.0, TAU),
        };

        let tributaries = [
            TributaryBranch {
                junction_x: j1_x,
                junction_z: j1_z,
                dir_x: p1_dx,
                dir_z: p1_dz,
                length: p1_len,
                half_width: p1_hw,
                depth_scale: 1.0,
                wiggle_amp: p1_wiggle,
                wiggle_phase: p1_phase,
            },
            TributaryBranch {
                junction_x: j2_x,
                junction_z: j2_z,
                dir_x: p2_dx,
                dir_z: p2_dz,
                length: p2_len,
                half_width: p2_hw,
                depth_scale: 0.96,
                wiggle_amp: p2_wiggle,
                wiggle_phase: p2_phase,
            },
            s1_branch,
            s2_branch,
        ];

        // Place main sandstone mesa and flanking outlier butte clear of the primary thalweg.
        let mesa_side = if rng.next_u64() & 1 == 0 { 1.0 } else { -1.0 };
        let mesa_x = random_between(rng, -0.24, 0.06);
        let mesa_z = centerline_at(mesa_x) + mesa_side * random_between(rng, 0.34, 0.44);
        let butte_x = random_between(rng, -0.48, -0.26);
        let butte_z = centerline_at(butte_x) - mesa_side * random_between(rng, 0.34, 0.46);

        Self {
            meander,
            meander_freq,
            drift,
            incision,
            half_width,
            mouth_x,
            fan_height,
            fan_spread,
            bench_height,
            strata_levels,
            strata_dip_x,
            strata_dip_z,
            tributaries,
            block_width,
            block_depth,
            mesa_height,
            mesa_center: Point { x: mesa_x, z: mesa_z },
            butte_center: Point { x: butte_x, z: butte_z },
            phase,
            phase2,
        }
    }

    fn centerline(&self, x: f64) -> f64 {
        self.meander * (self.meander_freq * x + self.phase).sin()
            + 0.045 * self.meander * (2.0 * self.meander_freq * x + self.phase2).sin()
            + self.drift * x
    }

    /// Signed meander curvature proxy in `[-1.0, 1.0]`: positive when the bend curves toward `-z`
    /// (inner point bar on `-z` side), negative when the bend curves toward `+z`.
    fn curvature_sign(&self, x: f64) -> f64 {
        let second_deriv = -(self.meander_freq * x + self.phase).sin()
            - 0.18 * (2.0 * self.meander_freq * x + self.phase2).sin();
        second_deriv.clamp(-1.0, 1.0)
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Canyon, Mesa, Strata, Tributaries};

        let center_z = self.centerline(p.x);
        let across = p.z - center_z;
        let curv = self.curvature_sign(p.x);

        // Canyon narrows in upper gorge and widens approaching the mouth (`mouth_x`).
        let mouth_open = smoothstep(self.mouth_x - 0.16, self.mouth_x + 0.18, p.x);
        let width = self.half_width
            * (0.82 + 0.16 * (6.5 * p.x + self.phase).cos() + 0.42 * mouth_open);

        // Floodplain meander asymmetry: thalweg shifts toward the outer cut-bank while the inner
        // bend builds a flatter point-bar / floodplain meander bench.
        let thalweg_shift = -curv * width * 0.24 * (1.0 - 0.6 * mouth_open);
        let thalweg_dist = (across - thalweg_shift).abs();
        let wall = smoothstep(width * 0.16, width, across.abs());
        let thalweg_wall = smoothstep(width * 0.10, width * 0.72, thalweg_dist);

        // Upstream canyon confinement fades cleanly into the open mouth and alluvial fan apron.
        let canyon_confinement = 1.0 - smoothstep(self.mouth_x - 0.12, self.mouth_x + 0.20, p.x);
        let longitudinal = (0.78 + 0.22 * smoothstep(-0.75, self.mouth_x - 0.10, p.x)) * canyon_confinement;

        let mut col = FormColumn::default();

        if features.contains(&Canyon) {
            // 1. Main incised canyon + asymmetric outer cut-bank thalweg.
            let gorge_cut = -self.incision * longitudinal * (0.68 * (1.0 - wall) + 0.32 * (1.0 - thalweg_wall));

            // 2. Floodplain meander bench (inner-bend point bar terrace above the thalweg).
            let inner_side = smoothstep(-0.06, 0.35, across * curv / width.max(0.05));
            let bench_band = band(across.abs() - width * 0.46, width * 0.34);
            let meander_bench =
                self.bench_height * longitudinal * inner_side * curv.abs() * bench_band;

            // 3. Alluvial fan deposition apron radiating downstream from the canyon mouth.
            let mouth_z = self.centerline(self.mouth_x);
            let fan_dx = p.x - (self.mouth_x - 0.04);
            let fan_dz = p.z - mouth_z;
            let fan_r = fan_dx.hypot(fan_dz / self.fan_spread);
            let fan_angle = fan_dz.atan2(fan_dx.max(1e-4));
            let fan_sector = smoothstep(self.mouth_x - 0.06, self.mouth_x + 0.14, p.x)
                * (1.0 - smoothstep(0.68, 1.22, fan_angle.abs()));
            let fan_lobe = (1.0 - smoothstep(0.06, 0.56, fan_r))
                * smoothstep(0.0, 0.09, fan_r);
            // Subtle braided distributary rills radiating down the fan surface.
            let distributaries = 0.88 + 0.12 * (11.0 * fan_angle + 4.0 * fan_r + self.phase).cos();
            let alluvial_fan = self.fan_height * fan_sector * fan_lobe * distributaries;

            col.add(Canyon, gorge_cut + meander_bench + alluvial_fan);
        }

        if features.contains(&Tributaries) {
            let mut best_cut: f64 = 0.0;
            let mut min_trib_wall: f64 = 1.0;
            for branch in &self.tributaries {
                let (cut, trib_wall) = branch.eval(p);
                if cut > best_cut {
                    best_cut = cut;
                }
                min_trib_wall = min_trib_wall.min(trib_wall);
            }
            // Subtle bench-lip relief on tributary rims + deep incised confluence cut.
            let confluence_blend = 0.28 + 0.72 * wall;
            let strata_lip = 0.04 * (1.0 - min_trib_wall) * stepped(min_trib_wall, 3);
            col.add(
                Tributaries,
                -0.78 * self.incision * best_cut * confluence_blend + strata_lip * best_cut,
            );
        }

        if features.contains(&Strata) {
            // Stepped fluvial terraces & 2-4m sedimentary sandstone bench ledges along the canyon
            // walls and surrounding escarpment, tilted by subtle regional geological bedding dip.
            let bedding_warp = self.strata_dip_x * p.x
                + self.strata_dip_z * p.z
                + 0.022 * (8.5 * p.x + self.phase).sin();
            let terrace_zone = (1.0 - smoothstep(width * 0.92, width * 2.35, across.abs()))
                * (0.35 + 0.65 * canyon_confinement);
            let wall_progress = (wall + bedding_warp).clamp(0.0, 1.0);
            let primary_tiers = stepped(wall_progress, self.strata_levels);
            let micro_tiers = stepped(wall_progress, self.strata_levels * 2);

            // Broad upper fluvial terrace bench flanking the canyon rim.
            let upper_bench = band(across.abs() - width * 1.18, width * 0.42)
                * (0.40 + 0.60 * canyon_confinement);
            let rim_strata = self.incision
                * (terrace_zone
                    * (0.22 * primary_tiers
                        + 0.66 * (primary_tiers - wall_progress)
                        + 0.18 * (micro_tiers - primary_tiers))
                    + 0.14 * upper_bench);
            col.add(Strata, rim_strata);
        }

        if features.contains(&Mesa) {
            // Primary caprock mesa with steep sandstone escarpment and stepped talus benches.
            let mx = (p.x - self.mesa_center.x + 0.032 * (11.0 * p.z + self.phase).sin()).abs();
            let mz = (p.z - self.mesa_center.z + 0.045 * (7.5 * p.x + self.phase2).cos()).abs();
            let block = (mx / self.block_width).powi(4) + (mz / self.block_depth).powi(4);
            let cap = 1.0 - smoothstep(0.54, 0.90, block);
            let talus = 1.0 - smoothstep(0.52, 3.20, block);
            let main_mesa = self.mesa_height * (0.68 * cap + 0.32 * stepped(talus, 5));

            // Secondary flanking sandstone outlier butte with crisp caprock rim.
            let bx = (p.x - self.butte_center.x + 0.02 * (13.0 * p.z + self.phase2).cos()).abs();
            let bz = (p.z - self.butte_center.z + 0.02 * (9.0 * p.x + self.phase).sin()).abs();
            let butte_block = (bx / (self.block_width * 0.56)).powi(4)
                + (bz / (self.block_depth * 0.58)).powi(4);
            let butte_cap = 1.0 - smoothstep(0.48, 0.88, butte_block);
            let butte_talus = 1.0 - smoothstep(0.46, 2.75, butte_block);
            let outlier = self.mesa_height * 0.65 * (0.66 * butte_cap + 0.34 * stepped(butte_talus, 4));

            col.add(Mesa, main_mesa.max(outlier));
        }

        col
    }
}
