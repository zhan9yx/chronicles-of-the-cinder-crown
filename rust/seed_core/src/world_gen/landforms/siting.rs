use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::{FRAC_PI_2, TAU};

use serde::{Deserialize, Serialize};

use super::{
    neighbors, region_stream, LandformCatalog, LandformError, LandformField, LandformGenerator,
    LandformInstance, CANDIDATE_SLOTS, MIN_SPACING_M, PRIMARY_CANDIDATE_SLOTS, REGION_PITCH_M,
};
use crate::relief::{ProtectedGeometry, ReliefSitePlan};
use crate::world_assets::ReviewStatus;
use crate::world_gen::{atlas::WorldAtlas, RegionCoord};

pub const WORLD_LANDFORM_VERSION: u32 = 1;

/// Survey the authored atlas with the same underlying terrain used by the relief pipeline.
/// Past the atlas, the surrounding wilderness keeps its ordinary procedural relief.
pub fn plan_world_landforms(
    world_seed: u64,
    bounds_xz: [f64; 4],
    protection: &LandformProtection,
    survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
) -> Result<LandformField, LandformError> {
    let [min_x, min_z, max_x, max_z] = bounds_xz;
    let (Some(min), Some(max)) = (super::region_at([min_x, min_z]), super::region_at([max_x, max_z]))
    else {
        return Err(LandformError::InvalidTile);
    };
    if min_x >= max_x || min_z >= max_z || max.rx.abs_diff(min.rx) > 64 || max.rz.abs_diff(min.rz) > 64 {
        return Err(LandformError::InvalidTile);
    }
    let regions = (min.rx..=max.rx)
        .flat_map(|rx| (min.rz..=max.rz).map(move |rz| RegionCoord::new(rx, rz)));
    let catalog = LandformCatalog::world_archetypes();
    let mut planner = LandformPlanner::new(world_seed, &catalog, protection);
    planner.world_archetypes = true;
    planner.plan_regions(regions, &|[x, z]| {
        if (min_x..=max_x).contains(&x) && (min_z..=max_z).contains(&z) {
            survey([x, z])
        } else {
            None
        }
    })
}

/// Parallel deterministic twin of [`plan_world_landforms`] for `Sync` survey closures.
/// Uses bounded `std::thread::scope` workers to compute independent region proposals and
/// merges them into a sorted `BTreeMap`, producing bit-exact identical results to
/// [`plan_world_landforms`].
pub fn plan_world_landforms_parallel(
    world_seed: u64,
    bounds_xz: [f64; 4],
    protection: &LandformProtection,
    survey: &(impl Fn([f64; 2]) -> Option<LandformSite> + Sync),
) -> Result<LandformField, LandformError> {
    let [min_x, min_z, max_x, max_z] = bounds_xz;
    let (Some(min), Some(max)) = (super::region_at([min_x, min_z]), super::region_at([max_x, max_z]))
    else {
        return Err(LandformError::InvalidTile);
    };
    if min_x >= max_x || min_z >= max_z || max.rx.abs_diff(min.rx) > 64 || max.rz.abs_diff(min.rz) > 64 {
        return Err(LandformError::InvalidTile);
    }
    let regions = (min.rx..=max.rx)
        .flat_map(|rx| (min.rz..=max.rz).map(move |rz| RegionCoord::new(rx, rz)));
    let catalog = LandformCatalog::world_archetypes();
    let mut planner = LandformPlanner::new(world_seed, &catalog, protection);
    planner.world_archetypes = true;
    planner.plan_regions_parallel(regions, &|[x, z]| {
        if (min_x..=max_x).contains(&x) && (min_z..=max_z).contains(&z) {
            survey([x, z])
        } else {
            None
        }
    })
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LandformHost {
    Inland,
    Volcanic,
    SolubleBedrock,
    Alpine,
    Coast,
    Geothermal,
}

impl LandformHost {
    fn supports(self, generator: LandformGenerator) -> bool {
        use LandformGenerator::*;
        match generator {
            Impact => self != Self::Coast,
            Volcanic => self == Self::Volcanic,
            Erosion => matches!(self, Self::Inland | Self::Alpine | Self::SolubleBedrock),
            Karst => self == Self::SolubleBedrock,
            Glacial => self == Self::Alpine,
            Coastal => self == Self::Coast,
            Hydrothermal => matches!(self, Self::Geothermal | Self::Volcanic),
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct LandformSite {
    pub host: LandformHost,
    /// Optional direction of local +X, in radians from world +X toward world +Z.
    /// For a coastal site this points from water toward land, and for a valley it is the valley axis.
    pub yaw_rad: Option<f64>,
}

impl LandformSite {
    pub const fn new(host: LandformHost) -> Self {
        Self {
            host,
            yaw_rad: None,
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct LandformProtection {
    areas: BTreeMap<String, (ProtectedGeometry, f64, [f64; 4])>,
}

impl LandformProtection {
    /// Project authored protection volumes onto the terrain plane and reserve the surveyed
    /// city, town, road, and river footprints. A 3D cut is excluded if its full support disk
    /// touches a protected projection, regardless of the elevation of the current surface.
    pub fn from_world(
        atlas: &WorldAtlas,
        relief_plans: &[&ReliefSitePlan],
    ) -> Result<Self, LandformError> {
        let mut protection = Self::default();
        for site in &atlas.sites {
            // Reserve the full capital grading apron (+185 m) and town approach (+120 m)
            // so no landform edifice or apron can ever encroach on any capital or town pad.
            let clearance_m = if site.is_capital() { 185.0 } else { 120.0 };
            protection.add(
                &site.id,
                ProtectedGeometry::cylinder(site.x, site.z, site.radius_m),
                clearance_m,
            )?;
        }
        for route in atlas.roads.iter().chain(&atlas.rivers) {
            for (segment, ends) in route.points.windows(2).enumerate() {
                // Enforce 48 m lateral exclusion beyond every road carriageway and river channel.
                protection.add(
                    format!("{}:{segment}", route.id),
                    ProtectedGeometry::capsule(ends[0], ends[1], route.width_m * 0.5),
                    48.0,
                )?;
            }
        }
        for plan in relief_plans {
            for volume in &plan.protected_volumes {
                protection.add(
                    format!("{}:{}", plan.region_id, volume.id),
                    volume.geometry.clone(),
                    volume.clearance_m,
                )?;
            }
            for outlet in plan
                .watershed_outlets
                .iter()
                .filter(|o| o.is_artificial_hydro)
            {
                let [x, _, z] = outlet.position_xyz;
                let radius_m = outlet.channel_width_m * 0.5;
                let geometry = if let Some([source_x, _, source_z]) = outlet.headwater_xyz {
                    ProtectedGeometry::capsule([source_x, source_z], [x, z], radius_m)
                } else {
                    ProtectedGeometry::cylinder(x, z, radius_m)
                };
                protection.add(
                    format!("{}:outlet:{}", plan.region_id, outlet.id),
                    geometry,
                    0.0,
                )?;
            }
        }
        Ok(protection)
    }

    pub fn add(
        &mut self,
        id: impl Into<String>,
        geometry: ProtectedGeometry,
        clearance_m: f64,
    ) -> Result<(), LandformError> {
        let id = id.into();
        if id.trim().is_empty() || !clearance_m.is_finite() || clearance_m < 0.0 {
            return Err(LandformError::InvalidProtection {
                id,
                reason: "id and finite nonnegative clearance are required".into(),
            });
        }
        if self.areas.contains_key(&id) {
            return Err(LandformError::InvalidProtection {
                id,
                reason: "duplicate protected area".into(),
            });
        }
        geometry
            .validate(&id)
            .map_err(|err| LandformError::InvalidProtection {
                id: id.clone(),
                reason: err.to_string(),
            })?;
        let bbox = geometry.bounds_xz(clearance_m);
        self.areas.insert(id, (geometry, clearance_m, bbox));
        Ok(())
    }

    pub fn conflict(&self, instance: &LandformInstance) -> Option<&str> {
        let [x, z] = instance.center_xz_m();
        let rad = instance.radius_m();
        let pad_eps = rad + 1e-9;
        self.areas.iter().find_map(|(id, (geometry, clearance, bbox))| {
            if x + pad_eps < bbox[0]
                || x - pad_eps > bbox[2]
                || z + pad_eps < bbox[1]
                || z - pad_eps > bbox[3]
            {
                return None;
            }
            geometry
                .contains_xz(x, z, *clearance + rad)
                .then_some(id.as_str())
        })
    }
}

pub struct LandformPlanner<'a> {
    world_seed: u64,
    catalog: &'a LandformCatalog,
    protection: &'a LandformProtection,
    include_pending_for_preview: bool,
    world_archetypes: bool,
}

impl<'a> LandformPlanner<'a> {
    pub const fn new(
        world_seed: u64,
        catalog: &'a LandformCatalog,
        protection: &'a LandformProtection,
    ) -> Self {
        Self {
            world_seed,
            catalog,
            protection,
            include_pending_for_preview: false,
            world_archetypes: false,
        }
    }

    /// Permit unreviewed terrain recipes for offline evaluation.
    pub fn with_pending_recipes_for_preview(mut self) -> Self {
        self.include_pending_for_preview = true;
        self
    }

    /// Survey must yield the same result for a world point regardless of loaded tiles.
    /// Every eligible proposal competes with the full disk of other eligible proposals from
    /// its region and its eight neighbors. A lower rank wins a conflict, including across
    /// borders, so region load order never changes the result.
    pub fn plan_region(
        &self,
        region: RegionCoord,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Vec<LandformInstance> {
        let proposals = neighbors(region)
            .map(|neighbor| (neighbor, self.proposals(neighbor, survey)))
            .collect();
        Self::resolve_region(region, &proposals).collect()
    }

    /// Build a field for a set of regions. Include the neighbors of the sampled area so
    /// contributions crossing a region border are present in the field.
    pub fn plan_regions(
        &self,
        regions: impl IntoIterator<Item = RegionCoord>,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Result<LandformField, LandformError> {
        let regions: BTreeSet<_> = regions.into_iter().collect();
        let neighbors: BTreeSet<_> = regions.iter().copied().flat_map(neighbors).collect();
        let proposals = neighbors.into_iter()
            .map(|region| (region, self.proposals(region, survey)))
            .collect();
        let instances = regions.into_iter()
            .flat_map(|region| Self::resolve_region(region, &proposals))
            .collect();
        LandformField::from_instances(self.world_seed, instances, self.protection)
    }

    /// Parallel deterministic version of [`Self::plan_regions`] for `Sync` survey closures.
    pub fn plan_regions_parallel(
        &self,
        regions: impl IntoIterator<Item = RegionCoord>,
        survey: &(impl Fn([f64; 2]) -> Option<LandformSite> + Sync),
    ) -> Result<LandformField, LandformError> {
        let regions: BTreeSet<_> = regions.into_iter().collect();
        let neighbor_vec: Vec<RegionCoord> = regions
            .iter()
            .copied()
            .flat_map(neighbors)
            .collect::<BTreeSet<_>>()
            .into_iter()
            .collect();
        let workers = std::thread::available_parallelism()
            .map(|n| n.get())
            .unwrap_or(1)
            .clamp(1, 6);
        let proposals: BTreeMap<RegionCoord, Vec<Proposal>> = if workers <= 1 || neighbor_vec.len() < 12 {
            neighbor_vec
                .into_iter()
                .map(|region| (region, self.proposals(region, survey)))
                .collect()
        } else {
            let chunk_size = neighbor_vec.len().div_ceil(workers);
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(workers);
                for chunk in neighbor_vec.chunks(chunk_size) {
                    handles.push(scope.spawn(move || {
                        chunk
                            .iter()
                            .copied()
                            .map(|region| (region, self.proposals(region, survey)))
                            .collect::<Vec<_>>()
                    }));
                }
                let mut map = BTreeMap::new();
                for handle in handles {
                    for (region, props) in handle.join().expect("landform siting worker panicked") {
                        map.insert(region, props);
                    }
                }
                map
            })
        };
        let instances = regions
            .into_iter()
            .flat_map(|region| Self::resolve_region(region, &proposals))
            .collect();
        LandformField::from_instances(self.world_seed, instances, self.protection)
    }

    fn resolve_region(
        region: RegionCoord,
        proposals: &BTreeMap<RegionCoord, Vec<Proposal>>,
    ) -> impl Iterator<Item = LandformInstance> + '_ {
        proposals.get(&region).into_iter().flatten().filter(move |proposal| {
            !neighbors(region).filter_map(|r| proposals.get(&r)).flatten().any(|other| {
                other.rank() < proposal.rank() && other.instance.overlaps(&proposal.instance)
            })
        }).map(|proposal| proposal.instance.clone())
    }

    fn proposals(
        &self,
        region: RegionCoord,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Vec<Proposal> {
        if self.world_archetypes {
            return self.world_proposals(region, survey);
        }
        let stream = region_stream(self.world_seed, region);
        (0..PRIMARY_CANDIDATE_SLOTS)
            .filter_map(|slot| {
                let mut site_rng = stream.fork("siting", u64::from(slot));
                let center_xz_m = [
                    f64::from(region.rx) * REGION_PITCH_M
                        + (site_rng.next_f64() * REGION_PITCH_M).floor(),
                    f64::from(region.rz) * REGION_PITCH_M
                        + (site_rng.next_f64() * REGION_PITCH_M).floor(),
                ];
                let site = survey(center_xz_m)?;
                if site.yaw_rad.is_some_and(|yaw| !(0.0..TAU).contains(&yaw)) {
                    return None;
                }
                let eligible: Vec<_> = self
                    .catalog
                    .recipes()
                    .filter(|recipe| {
                        site.host.supports(recipe.generator())
                            && (self.include_pending_for_preview
                                || recipe.review_status() == ReviewStatus::Reviewed)
                    })
                    .collect();
                let last_index = i32::try_from(eligible.len().checked_sub(1)?).ok()?;
                let choice = site_rng.range_i32(0, last_index);
                let recipe = eligible.get(choice as usize)?;
                let instance =
                    recipe.instantiate_at(self.world_seed, region, slot, center_xz_m, site.yaw_rad);
                self.protection
                    .conflict(&instance)
                    .is_none()
                    .then(|| Proposal {
                        tier: 0,
                        priority: site_rng.next_u64(),
                        instance,
                    })
            })
            .collect()
    }

    fn world_proposals(
        &self,
        region: RegionCoord,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Vec<Proposal> {
        use LandformGenerator::*;
        let stream = region_stream(self.world_seed, region)
            .fork("world_archetypes", u64::from(WORLD_LANDFORM_VERSION));
        (0..CANDIDATE_SLOTS)
            .filter_map(|slot| {
                let is_primary = slot < PRIMARY_CANDIDATE_SLOTS;
                let slot_stream = stream.fork("siting", u64::from(slot));
                let mut best = None;
                for attempt in 0..8 {
                    let mut rng = slot_stream.fork("survey", attempt);
                    let center = [
                        (f64::from(region.rx) + rng.next_f64()) * REGION_PITCH_M,
                        (f64::from(region.rz) + rng.next_f64()) * REGION_PITCH_M,
                    ];
                    let Some(site) = survey(center) else { continue };
                    let (generator, affinity, midscale_range) = if is_primary {
                        // Primary tier-0 macro slots: exact existing RNG & affinity contract.
                        let (gen, aff) = match site.host {
                            LandformHost::Coast => (Coastal, 2),
                            LandformHost::Volcanic => (Volcanic, 2),
                            LandformHost::Geothermal => (Hydrothermal, 2),
                            _ if rng.next_f64() < 0.11 => (Impact, 1),
                            LandformHost::SolubleBedrock => (Karst, 1),
                            LandformHost::Alpine => (Glacial, 1),
                            LandformHost::Inland => (Erosion, 1),
                        };
                        (gen, aff, None)
                    } else {
                        // Secondary tier-1 mid-scale wilderness slots: escarpments, crags, river
                        // bluffs, and rocky outcrops sized to fill gaps between macro landmarks
                        // without displacing tier-0 landmarks or encroaching on protected zones.
                        let (gen, aff, range) = match site.host {
                            LandformHost::Coast => (Coastal, 2, [145.0, 300.0]),
                            LandformHost::Geothermal => (Hydrothermal, 2, [130.0, 260.0]),
                            LandformHost::Volcanic => (Erosion, 1, [160.0, 330.0]),
                            LandformHost::SolubleBedrock => (Karst, 1, [145.0, 310.0]),
                            LandformHost::Alpine => (Glacial, 1, [180.0, 360.0]),
                            LandformHost::Inland => (Erosion, 1, [155.0, 340.0]),
                        };
                        (gen, aff, Some(range))
                    };
                    if best.as_ref().is_some_and(|(rank, _)| *rank >= affinity) {
                        continue;
                    }
                    let recipe = self.catalog.recipes().find(|r| r.generator() == generator)
                        .expect("all engine landform generators have archetypes");
                    let yaw = match generator {
                        Coastal | Erosion | Glacial => site.yaw_rad,
                        _ => None,
                    };
                    let instance = match midscale_range {
                        Some(range) => recipe.instantiate_with_diameter_range(
                            self.world_seed,
                            region,
                            slot,
                            center,
                            yaw,
                            range,
                        ),
                        None => recipe.instantiate_at(self.world_seed, region, slot, center, yaw),
                    };
                    if self.protection.conflict(&instance).is_none() {
                        best = Some((
                            affinity,
                            Proposal {
                                tier: u8::from(!is_primary),
                                priority: rng.next_u64(),
                                instance,
                            },
                        ));
                        if affinity == 2 {
                            break;
                        }
                    }
                }
                best.map(|(_, proposal)| proposal)
            })
            .collect()
    }
}

struct Proposal {
    tier: u8,
    priority: u64,
    instance: LandformInstance,
}

impl Proposal {
    fn rank(&self) -> (u8, u64, RegionCoord, u8) {
        (
            self.tier,
            self.priority,
            self.instance.region(),
            self.instance.data.slot,
        )
    }
}

/// Geological alignment connecting a sited primary landform to its surrounding macro slope,
/// drainage watershed azimuth, and tectonic strike direction (V5-12).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MacroLandformAlignment {
    pub instance_id: String,
    pub generator: LandformGenerator,
    pub center_xz_m: [f64; 2],
    pub radius_m: f64,
    pub downslope_azimuth_rad: f64,
    pub strike_azimuth_rad: f64,
    pub local_relief_m: f64,
    pub apron_reach_m: f64,
}

/// Regional siting diversity report confirming zero template-clone landforms and valid spacing.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionalDiversityReport {
    pub instance_count: usize,
    pub distinct_geometry_fingerprints: usize,
    pub distinct_generators: usize,
    pub min_clearance_gap_m: f64,
    pub has_template_clones: bool,
}

impl LandformPlanner<'_> {
    /// Derive macro downslope drainage and tectonic strike alignment around a sited landform
    /// instance by surveying an 8-point ring at `1.15 * radius_m`.
    pub fn derive_site_alignment(
        instance: &LandformInstance,
        elevation_fn: &impl Fn(f64, f64) -> f64,
    ) -> MacroLandformAlignment {
        derive_site_alignment(instance, elevation_fn)
    }

    /// Audit a [`LandformField`] for anti-clone template diversity and inter-landform clearance.
    pub fn audit_regional_anti_clone_diversity(field: &LandformField) -> RegionalDiversityReport {
        audit_regional_anti_clone_diversity(field)
    }
}

/// Derive macro downslope drainage and tectonic strike alignment around a sited landform instance
/// by surveying an 8-point ring at `1.15 * radius_m` on the caller-provided base terrain elevation.
pub fn derive_site_alignment(
    instance: &LandformInstance,
    elevation_fn: &impl Fn(f64, f64) -> f64,
) -> MacroLandformAlignment {
    let [cx, cz] = instance.center_xz_m();
    let radius_m = instance.diameter_m() * 0.5;
    let ring_r = (radius_m * 1.15).max(60.0);

    let mut gx = 0.0_f64;
    let mut gz = 0.0_f64;
    let mut min_h = f64::INFINITY;
    let mut max_h = f64::NEG_INFINITY;

    for i in 0..8 {
        let ang = TAU * (i as f64) / 8.0;
        let (sa, ca) = ang.sin_cos();
        let h = elevation_fn(cx + ca * ring_r, cz + sa * ring_r);
        if h.is_finite() {
            min_h = min_h.min(h);
            max_h = max_h.max(h);
            gx += h * ca;
            gz += h * sa;
        }
    }

    // Downslope points opposite the uphill gradient vector (gx, gz).
    let downslope_azimuth_rad = if gx.hypot(gz) > 1e-6 {
        (-gz).atan2(-gx).rem_euclid(TAU)
    } else {
        instance.yaw_rad().rem_euclid(TAU)
    };
    let strike_azimuth_rad = (downslope_azimuth_rad + FRAC_PI_2).rem_euclid(TAU);
    let local_relief_m = if max_h.is_finite() && min_h.is_finite() {
        (max_h - min_h).max(0.0)
    } else {
        0.0
    };

    MacroLandformAlignment {
        instance_id: instance.id().to_owned(),
        generator: instance.generator(),
        center_xz_m: [cx, cz],
        radius_m,
        downslope_azimuth_rad,
        strike_azimuth_rad,
        local_relief_m,
        apron_reach_m: radius_m * super::field::SECONDARY_APRON_MAX_RADIUS_MULT,
    }
}

/// Audit a [`LandformField`] to verify zero repetitive stamp-copy template clones and
/// valid non-overlapping inter-landform spacing across regions.
pub fn audit_regional_anti_clone_diversity(field: &LandformField) -> RegionalDiversityReport {
    let instances = field.instances();
    let mut fingerprints = BTreeSet::<(LandformGenerator, i64, i64, [i64; 5])>::new();
    let mut generators = BTreeSet::<LandformGenerator>::new();
    let mut min_gap = f64::INFINITY;

    for (idx, inst) in instances.iter().enumerate() {
        generators.insert(inst.generator());
        let [cx, cz] = inst.center_xz_m();
        let r = inst.diameter_m() * 0.5;
        let (sy, cy) = inst.yaw_rad().sin_cos();
        let mut probe_h = [0i64; 5];
        const LOCAL_PROBES: [[f64; 2]; 5] = [
            [0.0, 0.0],
            [0.28, 0.14],
            [-0.24, 0.31],
            [0.42, -0.26],
            [-0.38, -0.35],
        ];
        for (k, &[lx, lz]) in LOCAL_PROBES.iter().enumerate() {
            let wx = cx + r * (cy * lx - sy * lz);
            let wz = cz + r * (sy * lx + cy * lz);
            let h_norm = inst
                .sample([wx, wz])
                .map_or(0.0, |s| s.height_delta_m / r.max(1.0));
            probe_h[k] = (h_norm * 100_000.0).round() as i64;
        }
        fingerprints.insert((
            inst.generator(),
            (inst.diameter_m() * 100.0).round() as i64,
            (inst.yaw_rad() * 10_000.0).round() as i64,
            probe_h,
        ));

        for other in &instances[(idx + 1)..] {
            let [ox, oz] = other.center_xz_m();
            let dist = (cx - ox).hypot(cz - oz);
            let gap = dist - (r + other.diameter_m() * 0.5);
            min_gap = min_gap.min(gap);
        }
    }

    let instance_count = instances.len();
    let distinct_geometry_fingerprints = fingerprints.len();
    let min_clearance_gap_m = if min_gap.is_finite() {
        min_gap
    } else {
        MIN_SPACING_M
    };

    RegionalDiversityReport {
        instance_count,
        distinct_geometry_fingerprints,
        distinct_generators: generators.len(),
        min_clearance_gap_m,
        has_template_clones: distinct_geometry_fingerprints < instance_count,
    }
}
