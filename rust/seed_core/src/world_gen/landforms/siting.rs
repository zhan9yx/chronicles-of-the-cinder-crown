use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::TAU;

use super::{
    neighbors, region_stream, LandformCatalog, LandformError, LandformField, LandformGenerator,
    LandformInstance, CANDIDATE_SLOTS, REGION_PITCH_M,
};
use crate::relief::{ProtectedGeometry, ReliefSitePlan};
use crate::world_assets::ReviewStatus;
use crate::world_gen::{atlas::WorldAtlas, RegionCoord};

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
    areas: BTreeMap<String, (ProtectedGeometry, f64)>,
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
            protection.add(
                &site.id,
                ProtectedGeometry::cylinder(site.x, site.z, site.radius_m),
                0.0,
            )?;
        }
        for route in atlas.roads.iter().chain(&atlas.rivers) {
            for (segment, ends) in route.points.windows(2).enumerate() {
                protection.add(
                    format!("{}:{segment}", route.id),
                    ProtectedGeometry::capsule(ends[0], ends[1], route.width_m * 0.5),
                    0.0,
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
        self.areas.insert(id, (geometry, clearance_m));
        Ok(())
    }

    pub fn conflict(&self, instance: &LandformInstance) -> Option<&str> {
        let [x, z] = instance.center_xz_m();
        self.areas.iter().find_map(|(id, (geometry, clearance))| {
            geometry
                .contains_xz(x, z, *clearance + instance.radius_m())
                .then_some(id.as_str())
        })
    }
}

pub struct LandformPlanner<'a> {
    world_seed: u64,
    catalog: &'a LandformCatalog,
    protection: &'a LandformProtection,
    include_pending_for_preview: bool,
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
        let (local, adjacent): (Vec<_>, Vec<_>) = neighbors(region)
            .flat_map(|neighbor| self.proposals(neighbor, survey))
            .partition(|p| p.instance.region() == region);

        local
            .iter()
            .filter(|proposal| {
                !local.iter().chain(&adjacent).any(|other| {
                    other.rank() < proposal.rank() && other.instance.overlaps(&proposal.instance)
                })
            })
            .map(|proposal| proposal.instance.clone())
            .collect()
    }

    /// Build a field for a set of regions. Include the neighbors of the sampled area so
    /// contributions crossing a region border are present in the field.
    pub fn plan_regions(
        &self,
        regions: impl IntoIterator<Item = RegionCoord>,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Result<LandformField, LandformError> {
        let regions: BTreeSet<_> = regions.into_iter().collect();
        let instances = regions
            .into_iter()
            .flat_map(|r| self.plan_region(r, survey))
            .collect();
        LandformField::from_instances(self.world_seed, instances, self.protection)
    }

    fn proposals(
        &self,
        region: RegionCoord,
        survey: &impl Fn([f64; 2]) -> Option<LandformSite>,
    ) -> Vec<Proposal> {
        let stream = region_stream(self.world_seed, region);
        (0..CANDIDATE_SLOTS)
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
                        priority: site_rng.next_u64(),
                        instance,
                    })
            })
            .collect()
    }
}

struct Proposal {
    priority: u64,
    instance: LandformInstance,
}

impl Proposal {
    fn rank(&self) -> (u64, RegionCoord, u8) {
        (
            self.priority,
            self.instance.region(),
            self.instance.data.slot,
        )
    }
}
