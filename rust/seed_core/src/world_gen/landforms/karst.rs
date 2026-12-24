use super::{
    band, random_between, smoothstep, stepped, FormColumn, LandformFeature, Point, SeedRng, TAU,
};

/// Architectural class of a karst 3D portal or overhang opening.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum KarstPortalKind {
    /// Lateral cave mouth opening beneath an overhanging limestone brow.
    CliffPortal,
    /// Vertical collapse skylight where a tiered doline breaches a subterranean chamber.
    DolineSkylight,
    /// Limestone natural arch / through-cave portal with walkable rock roof and air span beneath.
    NaturalArch,
}

/// Explicit 3D cave/overhang portal & subterranean volume descriptor in normalized landform radii.
///
/// Exported alongside the height profile so multi-span voxel fields (`columns.rs` / `density_m`)
/// carve true overhanging cave entrances, skylights, and natural arches rather than heightmap-only
/// pits.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct KarstCaveMouth {
    /// Center of the portal throat in local landform coordinates (units of landform radius).
    pub local_xz: [f64; 2],
    /// Outward portal heading in radians in local `(x, z)` space.
    pub heading_rad: f64,
    /// Lateral half-width of the portal opening in landform radii.
    pub width_radii: f64,
    /// Longitudinal transition length from open portal mouth to full roofed gallery.
    pub length_radii: f64,
    /// Vertical air clearance beneath the portal overhang lip (in landform radii).
    pub clearance_radii: f64,
    /// Solid limestone roof thickness immediately behind the portal lip (in landform radii).
    pub roof_thickness_radii: f64,
    /// Cave floor depth below finished column surface at the portal threshold (in landform radii).
    pub floor_depth_radii: f64,
    /// Semantic portal geometry class.
    pub kind: KarstPortalKind,
}

/// Evaluated 3D overhang / subterranean cavity clearance at a column in normalized landform radii.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct KarstOverhangClearance {
    /// Depth from finished surface to cave ceiling (<= 0 opens as a sky-lit portal/skylight).
    pub ceiling_depth_radii: f64,
    /// Depth from finished surface to solid cave floor.
    pub floor_depth_radii: f64,
    /// Vertical air clearance `floor_depth_radii - ceiling_depth_radii`.
    pub clearance_radii: f64,
    /// Solid limestone overhang roof thickness above the cavity (0 when open to sky).
    pub overhang_roof_radii: f64,
    /// True when the ceiling opens into a cave mouth or doline skylight throat.
    pub is_open_portal: bool,
}

#[derive(Debug, Clone, Copy)]
struct KarstTower {
    center: Point,
    height: f64,
    rx: f64,
    rz: f64,
    cos_a: f64,
    sin_a: f64,
    flute_freq: f64,
    flute_phase: f64,
    crown_flatness: f64,
}

#[derive(Debug, Clone, Copy)]
struct KarstDoline {
    center: Point,
    radius: f64,
    aspect: f64,
    depth_scale: f64,
    tiers: u32,
    rim_height: f64,
    fracture_phase: f64,
    connects_to_cave: bool,
}

#[derive(Debug, Clone)]
pub(super) struct Karst {
    towers: [KarstTower; 6],
    dolines: [KarstDoline; 4],
    cave_mouths: [KarstCaveMouth; 3],
    sink_depth: f64,
    passage_amp: f64,
    passage_freq: f64,
    passage_width: f64,
    passage_depth: f64,
    passage_half_height: f64,
    side_branch_x: f64,
    side_branch_dir_x: f64,
    side_branch_dir_z: f64,
    side_branch_len: f64,
    side_branch_width: f64,
    phase: f64,
    phase2: f64,
}

impl Karst {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let sink_depth = random_between(rng, 0.14, 0.26);
        let passage_amp = random_between(rng, 0.10, 0.15);
        let passage_freq = random_between(rng, 4.1, 5.3);
        let passage_width = random_between(rng, 0.11, 0.16);
        let passage_depth = random_between(rng, 0.112, 0.138);
        let passage_half_height = random_between(rng, 0.056, 0.072);
        let phase = random_between(rng, 0.0, TAU);
        let phase2 = random_between(rng, 0.0, TAU);

        let passage_center_at = |x: f64| {
            passage_amp * (passage_freq * x + phase).sin()
                + 0.045 * (9.5 * x + phase2).sin()
        };

        // Clustered limestone tower / mogote karsts: 2 organic clusters (north & south flanks of
        // the central dissolution corridor), 3 fluted limestone towers per cluster.
        let cluster_anchors = [
            Point {
                x: random_between(rng, -0.34, -0.10),
                z: random_between(rng, 0.34, 0.48),
            },
            Point {
                x: random_between(rng, 0.12, 0.36),
                z: random_between(rng, -0.48, -0.34),
            },
        ];
        let towers = std::array::from_fn(|i| {
            let cluster = cluster_anchors[i / 3];
            let local_idx = (i % 3) as f64;
            let orbit_ang = local_idx * (TAU / 3.0) + random_between(rng, -0.42, 0.42) + phase;
            let orbit_r = if i % 3 == 0 {
                random_between(rng, 0.02, 0.08)
            } else {
                random_between(rng, 0.14, 0.24)
            };
            let cx = (cluster.x + orbit_r * orbit_ang.cos()).clamp(-0.62, 0.62);
            let cz = (cluster.z + orbit_r * orbit_ang.sin()).clamp(-0.62, 0.62);
            let rot = random_between(rng, 0.0, TAU);
            let (sin_a, cos_a) = rot.sin_cos();
            let base_height = if i % 3 == 0 {
                random_between(rng, 0.34, 0.48)
            } else {
                random_between(rng, 0.21, 0.36)
            };
            KarstTower {
                center: Point { x: cx, z: cz },
                height: base_height,
                rx: random_between(rng, 0.11, 0.17),
                rz: random_between(rng, 0.10, 0.16),
                cos_a,
                sin_a,
                flute_freq: (4 + (rng.next_u64() % 4)) as f64,
                flute_phase: random_between(rng, 0.0, TAU),
                crown_flatness: random_between(rng, 0.30, 0.55),
            }
        });

        // Tiered doline sinkholes with fractured limestone rims.
        // Primary collapse doline sits directly over the main dissolution passage in [-0.34, -0.18]
        // (clear of x = 0.0 so the central passage retains a thick solid roof).
        let primary_x = random_between(rng, -0.34, -0.18);
        let primary_z = passage_center_at(primary_x);
        let dolines = [
            KarstDoline {
                center: Point {
                    x: primary_x,
                    z: primary_z,
                },
                radius: random_between(rng, 0.18, 0.24),
                aspect: random_between(rng, 1.12, 1.32),
                depth_scale: 1.0,
                tiers: 3,
                rim_height: random_between(rng, 0.032, 0.056),
                fracture_phase: random_between(rng, 0.0, TAU),
                connects_to_cave: true,
            },
            KarstDoline {
                center: Point {
                    x: random_between(rng, 0.18, 0.34),
                    z: random_between(rng, 0.24, 0.42),
                },
                radius: random_between(rng, 0.14, 0.19),
                aspect: random_between(rng, 1.05, 1.28),
                depth_scale: 0.78,
                tiers: 2 + (rng.next_u64() % 2) as u32,
                rim_height: random_between(rng, 0.024, 0.044),
                fracture_phase: random_between(rng, 0.0, TAU),
                connects_to_cave: false,
            },
            KarstDoline {
                center: Point {
                    x: random_between(rng, -0.46, -0.26),
                    z: random_between(rng, -0.42, -0.22),
                },
                radius: random_between(rng, 0.12, 0.17),
                aspect: random_between(rng, 1.08, 1.30),
                depth_scale: 0.68,
                tiers: 2,
                rim_height: random_between(rng, 0.022, 0.038),
                fracture_phase: random_between(rng, 0.0, TAU),
                connects_to_cave: false,
            },
            KarstDoline {
                center: Point {
                    x: random_between(rng, 0.42, 0.56),
                    z: random_between(rng, -0.24, -0.06),
                },
                radius: random_between(rng, 0.11, 0.15),
                aspect: random_between(rng, 1.06, 1.24),
                depth_scale: 0.60,
                tiers: 2,
                rim_height: random_between(rng, 0.018, 0.034),
                fracture_phase: random_between(rng, 0.0, TAU),
                connects_to_cave: false,
            },
        ];

        // Side-gallery branch off the main dissolution tube leading to a natural limestone arch.
        let side_branch_x = random_between(rng, 0.14, 0.30);
        let side_branch_z = passage_center_at(side_branch_x);
        let side_sign = if side_branch_z > 0.0 { -1.0 } else { 1.0 };
        let side_ang = side_sign * random_between(rng, 0.68, 1.08);
        let side_branch_dir_x = side_ang.cos();
        let side_branch_dir_z = side_ang.sin();
        let side_branch_len = random_between(rng, 0.28, 0.38);
        let side_branch_width = passage_width * random_between(rng, 0.72, 0.88);

        // Explicit 3D cave mouths & overhang portals aligned to the dissolution network.
        let west_mouth_x = random_between(rng, -0.60, -0.50);
        let west_mouth_z = passage_center_at(west_mouth_x);
        let east_mouth_x = random_between(rng, 0.50, 0.60);
        let east_mouth_z = passage_center_at(east_mouth_x);
        let arch_x = side_branch_x + side_branch_dir_x * (side_branch_len * 0.82);
        let arch_z = side_branch_z + side_branch_dir_z * (side_branch_len * 0.82);

        let roof_thickness = (passage_depth - passage_half_height).max(0.035);
        let floor_depth = passage_depth + passage_half_height;

        let cave_mouths = [
            KarstCaveMouth {
                local_xz: [west_mouth_x, west_mouth_z],
                heading_rad: std::f64::consts::PI,
                width_radii: passage_width * 1.05,
                length_radii: random_between(rng, 0.14, 0.20),
                clearance_radii: passage_half_height * 2.05,
                roof_thickness_radii: roof_thickness,
                floor_depth_radii: floor_depth,
                kind: KarstPortalKind::CliffPortal,
            },
            KarstCaveMouth {
                local_xz: [primary_x, primary_z],
                heading_rad: 0.0,
                width_radii: dolines[0].radius * 0.56,
                length_radii: dolines[0].radius * 0.68,
                clearance_radii: passage_half_height * 2.25,
                roof_thickness_radii: roof_thickness * 0.88,
                floor_depth_radii: floor_depth * 1.06,
                kind: KarstPortalKind::DolineSkylight,
            },
            KarstCaveMouth {
                local_xz: [
                    0.5 * (east_mouth_x + arch_x.clamp(-0.62, 0.62)),
                    0.5 * (east_mouth_z + arch_z.clamp(-0.62, 0.62)),
                ],
                heading_rad: side_ang,
                width_radii: side_branch_width * 1.10,
                length_radii: random_between(rng, 0.15, 0.22),
                clearance_radii: passage_half_height * 1.95,
                roof_thickness_radii: roof_thickness * 0.92,
                floor_depth_radii: floor_depth * 0.96,
                kind: KarstPortalKind::NaturalArch,
            },
        ];

        Self {
            towers,
            dolines,
            cave_mouths,
            sink_depth,
            passage_amp,
            passage_freq,
            passage_width,
            passage_depth,
            passage_half_height,
            side_branch_x,
            side_branch_dir_x,
            side_branch_dir_z,
            side_branch_len,
            side_branch_width,
            phase,
            phase2,
        }
    }

    fn passage_center(&self, x: f64) -> f64 {
        self.passage_amp * (self.passage_freq * x + self.phase).sin()
            + 0.045 * (9.5 * x + self.phase2).sin()
    }

    /// Explicit 3D cave mouth, skylight, and natural arch descriptors for this karst instance.
    pub fn cave_mouths(&self) -> &[KarstCaveMouth] {
        &self.cave_mouths
    }

    /// Evaluates subterranean cavity & portal overhang clearance at local point `p`.
    ///
    /// Returns `None` outside the dissolution galleries and portal vaults. When inside a portal
    /// mouth or skylight throat, `ceiling_depth_radii` tapers smoothly to `<= 0.0` while
    /// `floor_depth_radii` remains recessed, producing an open 3D portal bounded by overhanging
    /// solid limestone roofs.
    pub fn overhang_clearance(&self, p: Point, sink_strength: f64) -> Option<KarstOverhangClearance> {
        let mut best: Option<[f64; 2]> = None; // [ceiling_depth_radii, floor_depth_radii]

        let mut merge_cavity = |ceil: f64, floor: f64| {
            if floor <= ceil {
                return;
            }
            best = Some(match best {
                None => [ceil, floor],
                Some([c0, f0]) => [c0.min(ceil), f0.max(floor)],
            });
        };

        // 1. Main winding dissolution gallery with vaulted elliptical ceiling.
        let across = (p.z - self.passage_center(p.x)) / self.passage_width;
        let end_cap = 1.0 - smoothstep(0.56, 0.80, p.x.abs());
        let main_half_h = (1.0 - across * across).max(0.0).sqrt() * self.passage_half_height * end_cap;
        if main_half_h > 0.002 {
            let depth_wave = 0.016 * (6.8 * p.x + self.phase).cos();
            let base_center = self.passage_depth + depth_wave;
            // Collapse doline thins the limestone roof above the gallery into a skylight.
            let doline_breach = 0.115 * smoothstep(0.52, 0.94, sink_strength);
            let ceil = base_center - main_half_h - doline_breach;
            let floor = base_center + main_half_h - 0.18 * doline_breach;
            merge_cavity(ceil, floor);
        }

        // 2. Branching side-gallery connecting the main tube to the natural arch / eastern portal.
        let bx = p.x - self.side_branch_x;
        let bz = p.z - self.passage_center(self.side_branch_x);
        let along = bx * self.side_branch_dir_x + bz * self.side_branch_dir_z;
        let perp = -bx * self.side_branch_dir_z + bz * self.side_branch_dir_x;
        if along > -0.05 && along < self.side_branch_len + 0.10 {
            let span_mask = smoothstep(-0.04, 0.06, along)
                * (1.0 - smoothstep(self.side_branch_len * 0.72, self.side_branch_len + 0.06, along));
            let u = perp / self.side_branch_width;
            let side_half_h =
                (1.0 - u * u).max(0.0).sqrt() * (self.passage_half_height * 0.88) * span_mask;
            if side_half_h > 0.002 {
                let arch_center = self.passage_depth * 0.94 + 0.012 * (8.0 * along + self.phase2).cos();
                merge_cavity(arch_center - side_half_h, arch_center + side_half_h);
            }
        }

        // 3. Explicit 3D cave mouths, skylight vaults, and natural arch overhangs.
        for mouth in self.cave_mouths() {
            let dx = p.x - mouth.local_xz[0];
            let dz = p.z - mouth.local_xz[1];
            let (sin_h, cos_h) = mouth.heading_rad.sin_cos();
            // Positive `out_s` points outward through the portal mouth; negative points into cave.
            let out_s = dx * cos_h + dz * sin_h;
            let lat = -dx * sin_h + dz * cos_h;

            let radial = (out_s / mouth.length_radii).hypot(lat / mouth.width_radii);
            if radial >= 1.15 {
                continue;
            }
            let lateral_arch = (1.0 - (lat / mouth.width_radii).powi(2)).max(0.0).sqrt();
            let envelope = (1.0 - smoothstep(0.55, 1.15, radial)) * lateral_arch;
            if envelope <= 0.003 {
                continue;
            }

            let floor = mouth.floor_depth_radii;
            let clearance = mouth.clearance_radii * (0.45 + 0.55 * envelope);
            let roof_depth = match mouth.kind {
                KarstPortalKind::DolineSkylight => {
                    // Skylight throat opens to sky in the center (`radial < 0.52`), ringed by
                    // a solid overhanging limestone rim (`0.52 <= radial < 1.0`).
                    let throat_open = 1.0 - smoothstep(0.32, 0.78, radial);
                    let solid_roof = mouth.roof_thickness_radii;
                    solid_roof * (1.0 - 1.45 * throat_open)
                }
                KarstPortalKind::CliffPortal => {
                    // Outward side (`out_s > 0`) opens smoothly to sky under a cliff brow;
                    // inward side (`out_s < 0`) thickens into the solid cave ceiling.
                    let open_factor = smoothstep(-0.35 * mouth.length_radii, 0.35 * mouth.length_radii, out_s);
                    let brow_roof = mouth.roof_thickness_radii * (1.0 - 1.30 * open_factor);
                    brow_roof.min(floor - clearance)
                }
                KarstPortalKind::NaturalArch => {
                    // Central bridge band (`|out_s| < 0.35 * length`) keeps a walkable solid roof,
                    // while both approach portals (`|out_s| > 0.45 * length`) open toward sky!
                    let bridge_span = 1.0 - smoothstep(0.24 * mouth.length_radii, 0.78 * mouth.length_radii, out_s.abs());
                    let open_ends = 1.0 - bridge_span;
                    mouth.roof_thickness_radii * (1.0 - 1.35 * open_ends)
                }
            };
            let ceil = roof_depth.min(floor - clearance * 0.65);
            merge_cavity(ceil, floor);
        }

        let [ceil, floor] = best?;
        let clearance = floor - ceil;
        if clearance <= 0.003 {
            return None;
        }
        Some(KarstOverhangClearance {
            ceiling_depth_radii: ceil,
            floor_depth_radii: floor,
            clearance_radii: clearance,
            overhang_roof_radii: ceil.max(0.0),
            is_open_portal: ceil <= 0.005,
        })
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Caves, Sinkholes, Towers};
        let mut col = FormColumn::default();
        let mut primary_sink_strength: f64 = 0.0;

        if features.contains(&Towers) {
            let mut skyline: f64 = 0.0;
            for tower in &self.towers {
                let dx = p.x - tower.center.x;
                let dz = p.z - tower.center.z;
                let lx = dx * tower.cos_a + dz * tower.sin_a;
                let lz = -dx * tower.sin_a + dz * tower.cos_a;
                let angle = lz.atan2(lx);
                // Vertical limestone karren dissolution flutes around the mogote perimeter.
                let flutes = 1.0
                    + 0.12 * (tower.flute_freq * angle + tower.flute_phase).cos()
                    + 0.05 * ((tower.flute_freq * 2.0 + 1.0) * angle - self.phase).sin();
                let r_norm = (lx / tower.rx).hypot(lz / tower.rz) / flutes;

                // Steep near-vertical cliff spire + subtle limestone bedding step + concave scree apron.
                let spire = 1.0 - smoothstep(tower.crown_flatness, 0.92, r_norm);
                let bedding_ledge = stepped(spire, 4);
                let talus = 1.0 - smoothstep(0.68, 1.55, r_norm);
                let tower_h =
                    tower.height * (0.72 * spire + 0.12 * bedding_ledge + 0.16 * talus);

                // Smooth-max clusters neighboring mogotes into shared limestone base plinths.
                let k = 0.045;
                let h = (k - (skyline - tower_h).abs()).max(0.0) / k;
                skyline = skyline.max(tower_h) + h * h * k * 0.25;
            }
            col.add(Towers, skyline);
        }

        if features.contains(&Sinkholes) {
            let mut sink_delta: f64 = 0.0;
            for doline in &self.dolines {
                let dx = p.x - doline.center.x;
                let dz = p.z - doline.center.z;
                let angle = dz.atan2(dx);
                // Joint-controlled polygonal/fractured limestone planform.
                let fracture_warp = 1.0
                    + 0.085 * (5.0 * angle + doline.fracture_phase).cos()
                    + 0.045 * (9.0 * angle - doline.fracture_phase).sin();
                let r = dx.hypot(dz * doline.aspect) / fracture_warp;

                // Tiered concentric doline collapse funnel.
                let bowl_linear = 1.0 - smoothstep(doline.radius * 0.14, doline.radius, r);
                let bowl_tiered = 0.45 * bowl_linear + 0.55 * stepped(bowl_linear, doline.tiers);

                // Fractured limestone rim collar encircling the doline lip.
                let rim_band = band(r - doline.radius * 1.04, doline.radius * 0.24);
                let rim_blocks =
                    0.70 + 0.30 * (7.0 * angle + doline.fracture_phase).cos().abs();
                let rim_lift = doline.rim_height * rim_band * rim_blocks;

                let local_delta = -self.sink_depth * doline.depth_scale * bowl_tiered + rim_lift;
                // Deepest depression wins inside overlapping bowls; fractured rims accumulate gently.
                if local_delta < 0.0 {
                    sink_delta = sink_delta.min(local_delta);
                } else if sink_delta >= 0.0 {
                    sink_delta = sink_delta.max(local_delta);
                }

                if doline.connects_to_cave {
                    primary_sink_strength = primary_sink_strength.max(bowl_linear);
                }
            }
            col.add(Sinkholes, sink_delta);
        }

        if features.contains(&Caves) {
            if let Some(ov) = self.overhang_clearance(p, primary_sink_strength) {
                let center_depth = 0.5 * (ov.ceiling_depth_radii + ov.floor_depth_radii);
                let half_height = 0.5 * ov.clearance_radii;
                col.carve(Caves, center_depth, half_height);
            }
        }

        col
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn karst_cave_mouth_descriptors_and_overhang_clearances_are_valid_across_32_seeds() {
        for seed in 0_u64..32 {
            let mut rng = SeedRng::from_seed(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15).wrapping_add(17));
            let karst = Karst::new(&mut rng);
            let mouths = karst.cave_mouths();
            assert_eq!(mouths.len(), 3, "seed {seed}");
            assert_eq!(mouths[0].kind, KarstPortalKind::CliffPortal);
            assert_eq!(mouths[1].kind, KarstPortalKind::DolineSkylight);
            assert_eq!(mouths[2].kind, KarstPortalKind::NaturalArch);

            for mouth in mouths {
                assert!(mouth.width_radii > 0.05 && mouth.length_radii > 0.08);
                assert!(mouth.clearance_radii > 0.08);
                assert!(mouth.roof_thickness_radii > 0.025);
                assert!(mouth.floor_depth_radii > mouth.roof_thickness_radii);
                let r = mouth.local_xz[0].hypot(mouth.local_xz[1]);
                assert!(r < 0.76, "portal mouth must sit inside landform fade plateau: r={r}");
            }

            // Central dissolution gallery at x = 0.0 has a solid limestone roof.
            let mid_z = karst.passage_center(0.0);
            let central = karst
                .overhang_clearance(Point { x: 0.0, z: mid_z }, 0.0)
                .expect("central cave gallery must exist at x=0");
            assert!(!central.is_open_portal, "seed {seed}");
            assert!(central.overhang_roof_radii > 0.025, "seed {seed}");
            assert!(central.clearance_radii > 0.08, "seed {seed}");

            // Skylight portal center opens to the sky while keeping a recessed floor.
            let sky_pt = Point {
                x: mouths[1].local_xz[0],
                z: mouths[1].local_xz[1],
            };
            let skylight = karst
                .overhang_clearance(sky_pt, 1.0)
                .expect("doline skylight must produce cavity");
            assert!(skylight.is_open_portal, "seed {seed}");
            assert!(skylight.floor_depth_radii > 0.10, "seed {seed}");
        }
    }
}
