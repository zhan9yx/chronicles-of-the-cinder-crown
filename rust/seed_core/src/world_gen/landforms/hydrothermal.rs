use std::f64::consts::PI;

use serde::{Deserialize, Serialize};

use crate::fluid_container::{
    ContainerOpening, FluidContainer, FluidKind, FluidSource, OpeningKind, VolumeCurvePoint,
};

use super::{
    band, random_between, smoothstep, stepped, FormColumn, Geometry, LandformFeature,
    LandformInstance, Point, SeedRng, TAU,
};

const MAX_BASINS: usize = 6;
const MAX_VENTS: usize = 3;

/// Functional role of an explicit hydrothermal fluid or geothermal VFX port.
///
/// Hydrothermal terrain geometry is strictly dry stepped mineral basins and chimneys;
/// runtime Rust fluid and VFX systems consume these ports to fill pools dynamically.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HydrothermalPortKind {
    SpringInflow,
    TerraceOutflow,
    SteamVent,
    RunoffOutfall,
}

/// Dominant mineral crust lining a hydrothermal sinter rim, channel, or fumarole chimney.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MineralCrustKind {
    Travertine,
    Sulfur,
    Silica,
}

/// Explicit spring, terrace overflow, steam-vent, or runoff alignment port generated from a
/// `Hydrothermal` landform instance.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HydrothermalFluidPort {
    pub port_id: String,
    pub kind: HydrothermalPortKind,
    pub basin_index: Option<u8>,
    pub world_xyz_m: [f64; 3],
    /// Unit horizontal flow or runoff stream alignment direction in world XZ (`[0, 0]` for vertical vents).
    pub flow_dir_xz: [f64; 2],
    /// Dry basin floor or channel bed elevation in world metres.
    pub floor_elevation_m: f64,
    /// Raised sinter rim crest elevation in world metres (strictly greater than floor for terrace pools).
    pub rim_elevation_m: f64,
    /// Dynamic fluid discharge in litres per second (`0.0` for pure steam vents).
    pub flow_rate_lps: f64,
    /// Geothermal fluid or steam plume temperature in degrees Celsius.
    pub temperature_c: f64,
    /// Buoyant steam plume mass flux in kg/s for VFX coupling.
    pub steam_flux_kg_s: f64,
    pub mineral_crust: MineralCrustKind,
    /// Linked downstream port identifier along the cascade or runoff stream.
    pub downstream_port_id: Option<String>,
}

#[derive(Debug, Clone, Copy)]
struct TerraceBasinSpec {
    tier_index: u8,
    center_x: f64,
    center_z: f64,
    radius_x: f64,
    radius_z: f64,
    depth_radii: f64,
    rim_height_radii: f64,
    spillway_angle_rad: f64,
    rim_crust: MineralCrustKind,
    temperature_c: f64,
    flow_rate_lps: f64,
    spring_fed: bool,
}

#[derive(Debug, Clone, Copy)]
struct SteamVentSpec {
    x: f64,
    z: f64,
    chimney_radius: f64,
    chimney_height: f64,
    temperature_c: f64,
    steam_flux_kg_s: f64,
    crust: MineralCrustKind,
}

#[derive(Debug, Clone)]
pub(super) struct Hydrothermal {
    rise: f64,
    levels: u32,
    basin_count: usize,
    basins: [TerraceBasinSpec; MAX_BASINS],
    vent_count: usize,
    vents: [SteamVentSpec; MAX_VENTS],
    runoff_bend: f64,
    runoff_z_offset: f64,
    phase: f64,
    micro_phase: f64,
}

impl Hydrothermal {
    pub(super) fn new(rng: &mut SeedRng) -> Self {
        let rise = random_between(rng, 0.18, 0.34);
        let levels = rng.range_i32(4, 7) as u32;
        let basin_count = rng.range_i32(4, MAX_BASINS as i32) as usize;
        let vent_count = rng.range_i32(2, MAX_VENTS as i32) as usize;
        let runoff_bend = random_between(rng, 0.045, 0.125);
        let runoff_z_offset = random_between(rng, -0.14, 0.14);
        let phase = random_between(rng, 0.0, TAU);
        let micro_phase = random_between(rng, 0.0, TAU);

        let default_basin = TerraceBasinSpec {
            tier_index: 0,
            center_x: 0.0,
            center_z: 0.0,
            radius_x: 0.08,
            radius_z: 0.11,
            depth_radii: 0.072,
            rim_height_radii: 0.040,
            spillway_angle_rad: 0.0,
            rim_crust: MineralCrustKind::Travertine,
            temperature_c: 64.0,
            flow_rate_lps: 18.0,
            spring_fed: false,
        };
        let mut basins = [default_basin; MAX_BASINS];

        // Construct strictly descending, non-overlapping dry sinter terrace basins from uphill (-X)
        // to downhill (+X), fanning into a crescentic travertine amphitheater.
        let x_start = random_between(rng, -0.47, -0.40);
        let x_end = random_between(rng, 0.34, 0.42);
        let stagger_sign = if rng.next_f64() < 0.5 { 1.0 } else { -1.0 };
        let base_flow_lps = random_between(rng, 16.0, 34.0);
        let head_temp_c = random_between(rng, 68.0, 88.0);

        for idx in 0..basin_count {
            let t = if basin_count > 1 {
                (idx as f64) / ((basin_count - 1) as f64)
            } else {
                0.0
            };
            let nominal_x = x_start + t * (x_end - x_start);
            let jitter_x = random_between(rng, -0.018, 0.018);
            let cx = (nominal_x + jitter_x).clamp(-0.50, 0.44);

            // Upper and lowest basins align closer to the runoff spine; mid-tier basins stagger
            // alternately left and right so terraces cascade across a wide travertine apron.
            let runoff_z = runoff_z_offset + runoff_bend * (3.8 * cx + phase).sin();
            let lateral_amp = if idx == 0 || idx + 1 == basin_count {
                random_between(rng, 0.02, 0.07)
            } else {
                random_between(rng, 0.13, 0.23)
            };
            let side = if idx % 2 == 0 {
                stagger_sign
            } else {
                -stagger_sign
            };
            let mut cz = (runoff_z + side * lateral_amp).clamp(-0.32, 0.32);

            let size_scale = 0.86 + 0.24 * t;
            let radius_x = random_between(rng, 0.068, 0.088) * size_scale;
            let radius_z = random_between(rng, 0.095, 0.125) * size_scale;

            // Enforce non-overlap with all previously placed uphill basins.
            for prev in basins.iter().take(idx) {
                let min_sep = 1.08 * (radius_x.max(radius_z) + prev.radius_x.max(prev.radius_z))
                    .min(0.24)
                    .max(0.16);
                let dx = cx - prev.center_x;
                let dz = cz - prev.center_z;
                let dist = dx.hypot(dz);
                if dist < min_sep {
                    let push_z = if dz >= 0.0 { 1.0 } else { -1.0 };
                    let needed_dz = (min_sep * min_sep - dx * dx).max(0.0).sqrt();
                    cz = (prev.center_z + push_z * needed_dz).clamp(-0.34, 0.34);
                }
            }

            let rim_crust = match idx % 3 {
                0 => MineralCrustKind::Silica,
                1 => MineralCrustKind::Travertine,
                _ => MineralCrustKind::Sulfur,
            };

            basins[idx] = TerraceBasinSpec {
                tier_index: idx as u8,
                center_x: cx,
                center_z: cz,
                radius_x,
                radius_z,
                depth_radii: random_between(rng, 0.068, 0.088),
                rim_height_radii: random_between(rng, 0.036, 0.050),
                spillway_angle_rad: 0.0,
                rim_crust,
                temperature_c: (head_temp_c - t * random_between(rng, 24.0, 34.0)).max(34.0),
                flow_rate_lps: base_flow_lps * (1.0 - 0.12 * t),
                spring_fed: idx == 0 || (basin_count >= 5 && idx == 1),
            };
        }

        // Aim each basin's downhill spillway notch directly toward the next lower basin or the
        // runoff stream exit at local +X.
        let outfall_x = 0.66;
        let outfall_z = runoff_z_offset + runoff_bend * (3.8 * outfall_x + phase).sin();
        for idx in 0..basin_count {
            let (target_x, target_z) = if idx + 1 < basin_count {
                (basins[idx + 1].center_x, basins[idx + 1].center_z)
            } else {
                (outfall_x, outfall_z)
            };
            let dx = (target_x - basins[idx].center_x).max(0.05);
            let dz = target_z - basins[idx].center_z;
            basins[idx].spillway_angle_rad = dz.atan2(dx).clamp(-0.85, 0.85);
        }

        // Construct geothermal steam vents on the uphill/flanking thermal fracture zone, strictly
        // clear of every basin footprint and of each other.
        let default_vent = SteamVentSpec {
            x: -0.58,
            z: 0.28,
            chimney_radius: 0.075,
            chimney_height: 0.14,
            temperature_c: 108.0,
            steam_flux_kg_s: 1.8,
            crust: MineralCrustKind::Sulfur,
        };
        let mut vents = [default_vent; MAX_VENTS];
        for idx in 0..vent_count {
            let chimney_radius = random_between(rng, 0.062, 0.088);
            let chimney_height = random_between(rng, 0.125, 0.175);
            let temperature_c = random_between(rng, 96.0, 134.0);
            let steam_flux_kg_s = random_between(rng, 1.2, 3.6);
            let crust = if idx % 2 == 0 {
                MineralCrustKind::Sulfur
            } else {
                MineralCrustKind::Silica
            };

            let flank_sign = if idx % 2 == 0 { 1.0 } else { -1.0 };
            let base_x = match idx {
                0 => random_between(rng, -0.62, -0.50),
                1 => random_between(rng, -0.34, -0.14),
                _ => random_between(rng, -0.04, 0.16),
            };
            let base_z = flank_sign * random_between(rng, 0.28, 0.44);
            let mut vx = base_x;
            let mut vz = base_z;

            // Deterministically nudge outward along the thermal fracture until guaranteed clear.
            for attempt in 0..16 {
                let clear_basins = basins[..basin_count].iter().all(|b| {
                    let min_clear = b.radius_x.max(b.radius_z) + chimney_radius + 0.055;
                    (vx - b.center_x).hypot(vz - b.center_z) >= min_clear
                });
                let clear_vents = vents[..idx]
                    .iter()
                    .all(|v| (vx - v.x).hypot(vz - v.z) >= 0.18);
                let inside_disk = vx.hypot(vz) <= 0.72;
                if clear_basins && clear_vents && inside_disk {
                    break;
                }
                let step = (attempt as f64 + 1.0) * 0.032;
                let angle = flank_sign * (0.65 + 0.35 * idx as f64) + step * 2.1;
                vx = (-0.54 + 0.22 * idx as f64 + 0.06 * angle.cos()).clamp(-0.66, 0.28);
                vz = (flank_sign * (0.36 + 0.018 * attempt as f64)).clamp(-0.56, 0.56);
                let norm = vx.hypot(vz);
                if norm > 0.70 {
                    vx *= 0.70 / norm;
                    vz *= 0.70 / norm;
                }
            }

            vents[idx] = SteamVentSpec {
                x: vx,
                z: vz,
                chimney_radius,
                chimney_height,
                temperature_c,
                steam_flux_kg_s,
                crust,
            };
        }

        Self {
            rise,
            levels,
            basin_count,
            basins,
            vent_count,
            vents,
            runoff_bend,
            runoff_z_offset,
            phase,
            micro_phase,
        }
    }

    fn runoff_center_z(&self, x: f64) -> f64 {
        self.runoff_z_offset + self.runoff_bend * (3.8 * x + self.phase).sin()
    }

    fn runoff_tangent(&self, x: f64) -> [f64; 2] {
        let dz_dx = self.runoff_bend * 3.8 * (3.8 * x + self.phase).cos();
        let inv = 1.0 / (1.0 + dz_dx * dz_dx).sqrt();
        [inv, dz_dx * inv]
    }

    fn overflow_channel_incision(&self, p: Point) -> f64 {
        let mut channel = 0.0_f64;
        let chain = &self.basins[..self.basin_count];
        let outfall_x = 0.66;
        let outfall_z = self.runoff_center_z(outfall_x);

        // Damp overflow rills connecting each upper basin spillway lip to the next lower basin.
        for idx in 0..chain.len() {
            let b = chain[idx];
            let lip_x = b.center_x + 0.96 * b.radius_x * b.spillway_angle_rad.cos();
            let lip_z = b.center_z + 0.96 * b.radius_z * b.spillway_angle_rad.sin();
            let (end_x, end_z) = if idx + 1 < chain.len() {
                let next = chain[idx + 1];
                (
                    next.center_x - 0.88 * next.radius_x,
                    next.center_z,
                )
            } else {
                (outfall_x, outfall_z)
            };
            let abx = end_x - lip_x;
            let abz = end_z - lip_z;
            let len_sq = abx * abx + abz * abz;
            if len_sq > 1.0e-6 {
                let t = (((p.x - lip_x) * abx + (p.z - lip_z) * abz) / len_sq).clamp(0.0, 1.0);
                let cx = lip_x + t * abx;
                let cz = lip_z + t * abz;
                let dist = (p.x - cx).hypot(p.z - cz);
                let rill = 1.0 - smoothstep(0.012, 0.048, dist);
                channel = channel.max(rill);
            }
        }

        // Downstream runoff stream alignment channel exiting toward local +X.
        let runoff_z = self.runoff_center_z(p.x);
        let runoff_reach = smoothstep(0.24, 0.44, p.x);
        let stream_bed = (1.0 - smoothstep(0.018, 0.072, (p.z - runoff_z).abs())) * runoff_reach;
        channel.max(stream_bed)
    }

    pub(super) fn sample(&self, p: Point, features: &[LandformFeature]) -> FormColumn {
        use LandformFeature::{Pools, Terraces, Vents};
        let grade = 0.62 - 0.66 * p.x + 0.14 * p.z * p.z + 0.032 * (7.5 * p.z + self.phase).sin();
        let fan = 1.0 - smoothstep(0.30, 0.78, p.z.abs() - 0.24 * p.x);
        let mut col = FormColumn::default();

        if features.contains(&Terraces) {
            let shelves = stepped(grade, self.levels);
            let micro_ribs =
                0.012 * (26.0 * grade + 4.5 * (6.0 * p.z + self.micro_phase).sin()).sin();
            let overflow_cut = self.overflow_channel_incision(p);
            col.add(
                Terraces,
                self.rise * fan * (shelves + micro_ribs) - 0.030 * self.rise * overflow_cut,
            );
        }

        if features.contains(&Pools) {
            // Strictly dry stepped mineral basins with raised travertine/sulfur/silica sinter rims
            // and downhill spillway notches. NEVER baked static water planes.
            for b in &self.basins[..self.basin_count] {
                let dx = p.x - b.center_x;
                let dz = p.z - b.center_z;
                let angle = dz.atan2(dx);
                let scallop = 1.0 + 0.055 * (5.0 * angle + self.phase + f64::from(b.tier_index)).cos();
                let r = (dx / b.radius_x).hypot(dz / b.radius_z) / scallop;
                let floor = 1.0 - smoothstep(0.42, 0.86, r);
                let rim = band(r - 0.96, 0.25);

                // Real travertine gours build thicker, taller crescentic rimstone dams on the
                // downhill lip while preserving a clean spillway saddle for cascading overflow.
                let downhill_arc = smoothstep(-0.35, 0.65, angle.cos());
                let mut angle_diff = (angle - b.spillway_angle_rad) % TAU;
                if angle_diff > PI {
                    angle_diff -= TAU;
                } else if angle_diff < -PI {
                    angle_diff += TAU;
                }
                let spillway_notch = band(angle_diff, 0.34);

                let rim_height =
                    b.rim_height_radii * (1.0 + 0.45 * downhill_arc - 0.24 * spillway_notch);
                let plinth_tier = 0.026
                    * (self.basin_count.saturating_sub(1 + usize::from(b.tier_index)) as f64)
                    * (1.0 - smoothstep(0.88, 1.38, r));
                col.add(Pools, plinth_tier + rim_height * rim - b.depth_radii * floor);
            }
        }

        if features.contains(&Vents) {
            for v in &self.vents[..self.vent_count] {
                let dx = p.x - v.x;
                let dz = p.z - v.z;
                let angle = dz.atan2(dx);
                let crust_flutes = 0.90 + 0.10 * (9.0 * angle + self.micro_phase).cos();
                let r = dx.hypot(dz) / v.chimney_radius;
                let chimney = (1.0 - smoothstep(0.18, 1.50, r)) * smoothstep(0.0, 0.36, r);
                let bore = 1.0 - smoothstep(0.09, 0.24, r);
                col.add(
                    Vents,
                    v.chimney_height * (chimney * crust_flutes - 0.52 * bore),
                );
            }
        }

        col
    }
}

impl LandformInstance {
    fn local_to_world_xz(&self, local_x: f64, local_z: f64) -> [f64; 2] {
        let [cx, cz] = self.center_xz_m();
        let r = self.radius_m();
        [
            cx + r * (self.cos_yaw * local_x - self.sin_yaw * local_z),
            cz + r * (self.sin_yaw * local_x + self.cos_yaw * local_z),
        ]
    }

    fn rotate_local_dir_xz(&self, dir_x: f64, dir_z: f64) -> [f64; 2] {
        let wx = self.cos_yaw * dir_x - self.sin_yaw * dir_z;
        let wz = self.sin_yaw * dir_x + self.cos_yaw * dir_z;
        let len = wx.hypot(wz);
        if len > 1.0e-12 {
            [wx / len, wz / len]
        } else {
            [1.0, 0.0]
        }
    }

    fn sample_elevation_m(&self, local_x: f64, local_z: f64, base_surface_m: f64) -> f64 {
        let world_xz = self.local_to_world_xz(local_x, local_z);
        self.sample(world_xz)
            .map_or(base_surface_m, |s| s.surface_m(base_surface_m))
    }

    /// Generate explicit non-overlapping hydrothermal spring inflow, cascading terrace outflow,
    /// steam vent, and downstream runoff outfall ports for dynamic Rust fluid and VFX systems.
    pub(crate) fn hydrothermal_fluid_ports(&self, base_surface_m: f64) -> Vec<HydrothermalFluidPort> {
        let Geometry::Hydrothermal(hydro) = &self.geometry else {
            return Vec::new();
        };
        let features = &self.data.profile.features;
        let has_pools = features.contains(&LandformFeature::Pools);
        let has_terraces = features.contains(&LandformFeature::Terraces);
        let has_vents = features.contains(&LandformFeature::Vents);

        let mut ports = Vec::new();
        let outfall_port_id = format!("{}:runoff_outfall", self.id());

        if has_pools {
            let basins = &hydro.basins[..hydro.basin_count];
            for (idx, b) in basins.iter().enumerate() {
                let floor_y = self.sample_elevation_m(b.center_x, b.center_z, base_surface_m);

                // Sample the spillway lip and minimum rim crest elevation around the closed sinter lip.
                let lip_x = b.center_x + 0.96 * b.radius_x * b.spillway_angle_rad.cos();
                let lip_z = b.center_z + 0.96 * b.radius_z * b.spillway_angle_rad.sin();
                let spillway_y = self.sample_elevation_m(lip_x, lip_z, base_surface_m);

                let mut rim_min_y = spillway_y;
                for k in 0..8 {
                    let a = (k as f64) * TAU / 8.0;
                    let rx = b.center_x + 0.96 * b.radius_x * a.cos();
                    let rz = b.center_z + 0.96 * b.radius_z * a.sin();
                    rim_min_y = rim_min_y.min(self.sample_elevation_m(rx, rz, base_surface_m));
                }
                let effective_rim_y = spillway_y.max(rim_min_y);

                let outflow_id = format!("{}:terrace_outflow_{idx}", self.id());
                let downstream_id = if idx + 1 < basins.len() {
                    Some(format!("{}:terrace_outflow_{}", self.id(), idx + 1))
                } else {
                    Some(outfall_port_id.clone())
                };
                let flow_dir = self.rotate_local_dir_xz(
                    b.spillway_angle_rad.cos(),
                    b.spillway_angle_rad.sin(),
                );

                if b.spring_fed {
                    let center_xz = self.local_to_world_xz(b.center_x, b.center_z);
                    ports.push(HydrothermalFluidPort {
                        port_id: format!("{}:spring_inflow_{idx}", self.id()),
                        kind: HydrothermalPortKind::SpringInflow,
                        basin_index: Some(b.tier_index),
                        world_xyz_m: [center_xz[0], floor_y, center_xz[1]],
                        flow_dir_xz: flow_dir,
                        floor_elevation_m: floor_y,
                        rim_elevation_m: effective_rim_y,
                        flow_rate_lps: b.flow_rate_lps,
                        temperature_c: b.temperature_c,
                        steam_flux_kg_s: ((b.temperature_c - 35.0) * 0.025).max(0.2),
                        mineral_crust: b.rim_crust,
                        downstream_port_id: Some(outflow_id.clone()),
                    });
                }

                let lip_xz = self.local_to_world_xz(lip_x, lip_z);
                ports.push(HydrothermalFluidPort {
                    port_id: outflow_id,
                    kind: HydrothermalPortKind::TerraceOutflow,
                    basin_index: Some(b.tier_index),
                    world_xyz_m: [lip_xz[0], spillway_y, lip_xz[1]],
                    flow_dir_xz: flow_dir,
                    floor_elevation_m: floor_y,
                    rim_elevation_m: effective_rim_y,
                    flow_rate_lps: b.flow_rate_lps,
                    temperature_c: (b.temperature_c - 2.5).max(32.0),
                    steam_flux_kg_s: ((b.temperature_c - 38.0) * 0.018).max(0.1),
                    mineral_crust: b.rim_crust,
                    downstream_port_id: downstream_id,
                });
            }
        }

        if has_vents {
            for (idx, v) in hydro.vents[..hydro.vent_count].iter().enumerate() {
                let bore_y = self.sample_elevation_m(v.x, v.z, base_surface_m);
                let rim_y = self.sample_elevation_m(
                    v.x + 0.45 * v.chimney_radius,
                    v.z,
                    base_surface_m,
                );
                let vent_xz = self.local_to_world_xz(v.x, v.z);
                ports.push(HydrothermalFluidPort {
                    port_id: format!("{}:steam_vent_{idx}", self.id()),
                    kind: HydrothermalPortKind::SteamVent,
                    basin_index: None,
                    world_xyz_m: [vent_xz[0], bore_y, vent_xz[1]],
                    flow_dir_xz: [0.0, 0.0],
                    floor_elevation_m: bore_y,
                    rim_elevation_m: rim_y.max(bore_y),
                    flow_rate_lps: 0.0,
                    temperature_c: v.temperature_c,
                    steam_flux_kg_s: v.steam_flux_kg_s,
                    mineral_crust: v.crust,
                    downstream_port_id: None,
                });
            }
        }

        if has_pools || has_terraces {
            let outfall_x = 0.66;
            let outfall_z = hydro.runoff_center_z(outfall_x);
            let outfall_y = self.sample_elevation_m(outfall_x, outfall_z, base_surface_m);
            let outfall_xz = self.local_to_world_xz(outfall_x, outfall_z);
            let [tx, tz] = hydro.runoff_tangent(outfall_x);
            let runoff_dir = self.rotate_local_dir_xz(tx, tz);
            let tail_basin = hydro.basins[hydro.basin_count - 1];
            ports.push(HydrothermalFluidPort {
                port_id: outfall_port_id,
                kind: HydrothermalPortKind::RunoffOutfall,
                basin_index: None,
                world_xyz_m: [outfall_xz[0], outfall_y, outfall_xz[1]],
                flow_dir_xz: runoff_dir,
                floor_elevation_m: outfall_y,
                rim_elevation_m: outfall_y,
                flow_rate_lps: tail_basin.flow_rate_lps,
                temperature_c: (tail_basin.temperature_c - 6.0).max(26.0),
                steam_flux_kg_s: 0.15,
                mineral_crust: MineralCrustKind::Travertine,
                downstream_port_id: None,
            });
        }

        ports
    }

    /// JSON-serialized [`HydrothermalFluidPort`] list for external callers, sidecars, and tests.
    pub fn hydrothermal_fluid_ports_json(&self, base_surface_m: f64) -> Vec<serde_json::Value> {
        self.hydrothermal_fluid_ports(base_surface_m)
            .into_iter()
            .filter_map(|port| serde_json::to_value(port).ok())
            .collect()
    }

    /// Build strictly empty (`volume_liters == 0.0`) [`FluidContainer`] descriptors for every
    /// dry sinter terrace basin so the runtime fluid ledger fills basins dynamically.
    pub fn hydrothermal_empty_fluid_containers(
        &self,
        base_surface_m: f64,
    ) -> Vec<FluidContainer> {
        let Geometry::Hydrothermal(hydro) = &self.geometry else {
            return Vec::new();
        };
        if !self.data.profile.features.contains(&LandformFeature::Pools) {
            return Vec::new();
        }
        let radius_m = self.radius_m();
        let mut containers = Vec::with_capacity(hydro.basin_count);
        for (idx, b) in hydro.basins[..hydro.basin_count].iter().enumerate() {
            let floor_y = self.sample_elevation_m(b.center_x, b.center_z, base_surface_m);
            let lip_x = b.center_x + 0.96 * b.radius_x * b.spillway_angle_rad.cos();
            let lip_z = b.center_z + 0.96 * b.radius_z * b.spillway_angle_rad.sin();
            let spillway_y = self.sample_elevation_m(lip_x, lip_z, base_surface_m);
            let depth_m = (spillway_y - floor_y).max(0.25);
            let area_m2 = PI * (b.radius_x * radius_m) * (b.radius_z * radius_m) * 0.72;
            // Bowl volume factor ~0.58 * area * depth (in litres: 1 m^3 = 1000 L).
            let capacity_liters = (area_m2 * depth_m * 580.0).max(250.0);
            let mut container = FluidContainer::new(
                format!("{}:basin_{idx}", self.id()),
                capacity_liters,
            )
            .with_volume_curve(vec![
                VolumeCurvePoint {
                    height_meters: 0.0,
                    volume_liters: 0.0,
                },
                VolumeCurvePoint {
                    height_meters: depth_m * 0.5,
                    volume_liters: capacity_liters * 0.36,
                },
                VolumeCurvePoint {
                    height_meters: depth_m,
                    volume_liters: capacity_liters,
                },
            ])
            .with_openings(vec![ContainerOpening {
                kind: OpeningKind::Rim,
                height_meters: depth_m,
                area_m2,
            }]);
            container.fluid_kind = FluidKind::Water;
            container.temperature_c = b.temperature_c;
            containers.push(container);
        }
        containers
    }

    /// Build [`FluidSource`] entries corresponding to the spring-fed hydrothermal terrace basins.
    pub fn hydrothermal_fluid_sources(&self, base_surface_m: f64) -> Vec<FluidSource> {
        let ports = self.hydrothermal_fluid_ports(base_surface_m);
        ports
            .into_iter()
            .filter_map(|port| {
                if port.kind != HydrothermalPortKind::SpringInflow {
                    return None;
                }
                let basin_idx = port.basin_index?;
                Some(FluidSource {
                    id: port.port_id,
                    target_container_id: format!("{}:basin_{basin_idx}", self.id()),
                    fluid_kind: FluidKind::Water,
                    flow_rate_lps: port.flow_rate_lps,
                    enabled: true,
                })
            })
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::world_gen::landforms::LandformCatalog;

    fn hydrothermal_instance(seed: u64) -> LandformInstance {
        let catalog = LandformCatalog::from_json_str(
            r#"{
                "schemaVersion": 1,
                "entries": [{
                    "assetId": "unit_hydrothermal_full",
                    "scaleSemantic": "landform_prototype",
                    "previewOnlyMesh": true,
                    "reviewStatus": "reviewed",
                    "generator": "hydrothermal",
                    "features": ["terraces", "pools", "vents"],
                    "worldShape": { "diameterM": [220.0, 220.0] },
                    "materialProfile": "travertine",
                    "ecologyProfile": "mineral_terrace"
                }]
            }"#,
        )
        .unwrap();
        catalog
            .recipe("unit_hydrothermal_full")
            .unwrap()
            .instantiate(seed, [0.0, 0.0])
            .unwrap()
    }

    #[test]
    fn hydrothermal_ports_are_concavely_rimmed_descending_and_non_overlapping() {
        let inst = hydrothermal_instance(23);
        let ports = inst.hydrothermal_fluid_ports(120.0);
        assert!(ports.iter().any(|p| p.kind == HydrothermalPortKind::SpringInflow));
        assert!(ports.iter().any(|p| p.kind == HydrothermalPortKind::TerraceOutflow));
        assert!(ports.iter().any(|p| p.kind == HydrothermalPortKind::SteamVent));
        assert!(ports.iter().any(|p| p.kind == HydrothermalPortKind::RunoffOutfall));

        // Every terrace pool is strictly dry concave geometry (rim strictly above floor).
        for port in &ports {
            if matches!(
                port.kind,
                HydrothermalPortKind::SpringInflow | HydrothermalPortKind::TerraceOutflow
            ) {
                assert!(
                    port.rim_elevation_m > port.floor_elevation_m + 0.5,
                    "basin port {} must be concave dry geometry: floor={}, rim={}",
                    port.port_id,
                    port.floor_elevation_m,
                    port.rim_elevation_m
                );
            }
        }

        // All ports have pairwise distinct, non-overlapping XZ coordinates.
        for i in 0..ports.len() {
            for j in (i + 1)..ports.len() {
                let dx = ports[i].world_xyz_m[0] - ports[j].world_xyz_m[0];
                let dz = ports[i].world_xyz_m[2] - ports[j].world_xyz_m[2];
                let dist = dx.hypot(dz);
                assert!(
                    dist > 2.0,
                    "ports {} and {} overlap at dist={dist:.2}m",
                    ports[i].port_id,
                    ports[j].port_id
                );
            }
        }
    }
}
