//! Resolved world settlement hierarchy and its deterministic spatial queries.

use serde::Serialize;
use serde_json::{json, Value};

use super::catalog::{capital_blueprints, town_blueprints, TransportRole};
use super::layout::{
    capital_layout, facilities, procedural_layout_on_terrain, supply_hook, town_layout,
    FacilityCount, HamletArchetype, SettlementLayout, SettlementScaleTier,
};
use super::network::{CorridorClip, ReachabilityReport, TradeRoute, TransportNetwork};
use super::placement::{
    hamlet_archetype_for_probe, procedural_name, resolve_procedural_in_region,
};
use super::terrain::{LandformExclusion, TerrainProbe, TerrainSurveyor};
use super::{
    bearing_deg, dist, hash_str, hash_words, unit, FacilityKind, QualityTier, RegionRect,
    ResourceKind, SettlementTier, SETTLEMENT_SOLVER_VERSION,
};
use crate::urban_grammar::district_profile::{
    settlement_district_profile, SettlementDistrictProfile, WorldBiomeGrammar,
};
use crate::urban_grammar::DistrictArchetype;
use crate::world_gen::atlas;
use crate::world_gen::landforms::LandformField;

const SALT_POPULATION: u64 = 0x9090_0000_0000_0001;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Settlement {
    pub id: String,
    pub display_name: String,
    pub tier: SettlementTier,
    pub fixed: bool,
    pub atlas_site_id: Option<String>,
    pub x: f64,
    pub z: f64,
    pub radius_m: f64,
    pub elevation_m: f64,
    pub biome_id: &'static str,
    pub identity: String,
    pub transport_role: TransportRole,
    pub economy: ResourceKind,
    pub population: u32,
    pub facilities: Vec<FacilityCount>,
    pub supply: super::layout::SupplyHook,
    pub layout: SettlementLayout,
    /// Surveyed trunk carrying a post station.
    pub road_id: Option<String>,
    /// Terrain survey for procedural settlements (fixed ones use the authored site).
    pub survey: Option<TerrainProbe>,
}

impl Settlement {
    pub fn center(&self) -> [f64; 2] {
        [self.x, self.z]
    }

    pub fn contains(&self, x: f64, z: f64) -> bool {
        dist(self.center(), [x, z]) <= self.radius_m
    }

    pub fn facility_count(&self, kind: FacilityKind) -> u32 {
        self.facilities
            .iter()
            .filter(|f| f.kind == kind)
            .map(|f| f.count)
            .sum()
    }

    /// Authoritative streaming scale tier (`camp_lair`, `hamlet`, `village`,
    /// `market_town`, `fortified_town`, `capital_district`).
    pub fn streaming_tier(&self) -> SettlementScaleTier {
        if let Some(spec) = &self.layout.scale_spec {
            return spec.scale_tier;
        }
        match self.tier {
            SettlementTier::Camp => SettlementScaleTier::CampLair,
            SettlementTier::PostStation => SettlementScaleTier::Hamlet,
            SettlementTier::Village => {
                if self.radius_m < 68.0 {
                    SettlementScaleTier::Hamlet
                } else {
                    SettlementScaleTier::Village
                }
            }
            SettlementTier::Town => {
                if self.population >= 1_800 {
                    SettlementScaleTier::FortifiedTown
                } else {
                    SettlementScaleTier::MarketTown
                }
            }
            SettlementTier::Capital => SettlementScaleTier::CapitalDistrict,
        }
    }

    /// Canonical 12-biome architectural grammar resolved from this settlement's biome.
    pub fn world_biome(&self) -> WorldBiomeGrammar {
        if let Some(spec) = &self.layout.scale_spec {
            return spec.biome;
        }
        WorldBiomeGrammar::from_biome_key(self.biome_id)
    }

    /// Primary district archetype for this settlement's core.
    pub fn primary_archetype(&self) -> DistrictArchetype {
        self.layout
            .districts
            .first()
            .map_or_else(|| self.streaming_tier().default_archetype(), |d| d.archetype)
    }

    /// Authoritative [`SettlementDistrictProfile`] for this settlement's core district.
    pub fn district_profile(&self) -> SettlementDistrictProfile {
        self.district_profile_for(self.primary_archetype())
    }

    /// Authoritative [`SettlementDistrictProfile`] for a specific district archetype in this settlement.
    pub fn district_profile_for(&self, archetype: DistrictArchetype) -> SettlementDistrictProfile {
        settlement_district_profile(self.streaming_tier(), self.world_biome(), archetype)
    }

    fn compact(&self) -> Value {
        json!({
            "id": self.id,
            "display_name": self.display_name,
            "tier": self.tier.as_str(),
            "fixed": self.fixed,
            "x": self.x,
            "z": self.z,
            "radius_m": self.radius_m,
            "elevation_m": self.elevation_m,
            "biome_id": self.biome_id,
            "identity": self.identity,
            "transport_role": self.transport_role.as_str(),
            "economy": self.economy.as_str(),
            "population": self.population,
        })
    }
}

/// District/zone lookup result for a world point.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct DistrictHit {
    pub settlement_id: String,
    pub tier: SettlementTier,
    pub district_id: String,
    pub archetype: DistrictArchetype,
    pub distance_m: f64,
    pub bearing_deg: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct SettlementWorld {
    pub version: u32,
    pub seed: u64,
    pub quality: QualityTier,
    pub bounds: [f64; 4],
    pub area_km2: f64,
    pub settlements: Vec<Settlement>,
    pub network: TransportNetwork,
    pub trade_routes: Vec<TradeRoute>,
    pub landform_exclusions: Vec<LandformExclusion>,
    /// Procedural sites dropped because no land corridor reaches the capital network.
    pub isolated_pruned: Vec<String>,
}

#[derive(Serialize)]
struct DigestView<'a> {
    version: u32,
    seed: u64,
    bounds: [f64; 4],
    settlements: &'a [Settlement],
    network: &'a TransportNetwork,
    trade_routes: &'a [TradeRoute],
    landform_exclusions: &'a [LandformExclusion],
    isolated_pruned: &'a [String],
}

impl SettlementWorld {
    /// Resolve the full hierarchy from the world seed on the bundled atlas.
    pub fn resolve(seed: u64, quality: QualityTier) -> Self {
        Self::resolve_with_landforms(seed, quality, None)
    }

    /// Resolve with an optional world landform plan supplying caldera/crater exclusions.
    pub fn resolve_with_landforms(
        seed: u64,
        quality: QualityTier,
        landforms: Option<&LandformField>,
    ) -> Self {
        Self::resolve_with_constraints(seed, quality, landforms, &[])
    }

    /// Resolve with a landform plan and/or explicit exclusion discs.
    pub fn resolve_with_constraints(
        seed: u64,
        quality: QualityTier,
        landforms: Option<&LandformField>,
        extra_exclusions: &[LandformExclusion],
    ) -> Self {
        let surveyor =
            TerrainSurveyor::new(seed, landforms).with_exclusions(extra_exclusions.iter().cloned());
        let chart = atlas::atlas();
        let mut settlements = Vec::new();

        for bp in capital_blueprints() {
            let Some(site) = chart.site(bp.site_id) else {
                continue;
            };
            let layout = capital_layout(seed, chart, site, bp);
            let has_water = !layout.waterways.is_empty();
            settlements.push(Settlement {
                id: bp.site_id.to_string(),
                display_name: bp.display_name.to_string(),
                tier: SettlementTier::Capital,
                fixed: true,
                atlas_site_id: Some(site.id.clone()),
                x: site.x,
                z: site.z,
                radius_m: site.radius_m,
                elevation_m: site.elevation_m,
                biome_id: site.biome_id.id_str(),
                identity: bp.identity.to_string(),
                transport_role: TransportRole::Hub,
                economy: bp.produces[0],
                population: bp.population,
                facilities: facilities(SettlementTier::Capital, bp.population, None, has_water, bp.produces[0]),
                supply: supply_hook(bp.site_id, SettlementTier::Capital, bp.population, bp.produces),
                layout,
                road_id: None,
                survey: None,
            });
        }
        for bp in town_blueprints() {
            let Some(site) = chart.site(bp.site_id) else {
                continue;
            };
            let produces = bp.identity.produces();
            settlements.push(Settlement {
                id: bp.site_id.to_string(),
                display_name: bp.display_name.to_string(),
                tier: SettlementTier::Town,
                fixed: true,
                atlas_site_id: Some(site.id.clone()),
                x: site.x,
                z: site.z,
                radius_m: site.radius_m,
                elevation_m: site.elevation_m,
                biome_id: site.biome_id.id_str(),
                identity: bp.identity.as_str().to_string(),
                transport_role: bp.transport_role,
                economy: produces[0],
                population: bp.population,
                facilities: facilities(
                    SettlementTier::Town,
                    bp.population,
                    Some(bp.identity.signature_facility()),
                    false,
                    produces[0],
                ),
                supply: supply_hook(bp.site_id, SettlementTier::Town, bp.population, produces),
                layout: town_layout(seed, chart, site, bp),
                road_id: None,
                survey: None,
            });
        }

        let mut procedural = resolve_procedural_in_region(
            &surveyor,
            RegionRect::from_bounds(chart.bounds).expanded(1.0),
        );
        procedural.sort_by(|a, b| (a.tier, &a.id).cmp(&(b.tier, &b.id)));
        let mut proc_meta: Vec<(String, HamletArchetype)> = Vec::with_capacity(procedural.len());
        for c in procedural {
            let u = unit(hash_words(seed, SALT_POPULATION, &[hash_str(&c.id) as i64]));
            let population = match c.tier {
                SettlementTier::Village => 60 + (240.0 * c.score * (0.6 + 0.4 * u)).round() as u32,
                SettlementTier::PostStation => 12 + (18.0 * u).round() as u32,
                _ => 6 + (20.0 * u).round() as u32,
            };
            let produces = [c.economy];
            let archetype = hamlet_archetype_for_probe(c.tier, &c.probe, c.economy);
            let identity = match c.tier {
                SettlementTier::Village => archetype.as_str().to_string(),
                _ => format!("{}_{}", c.economy.as_str(), c.tier.as_str()),
            };
            proc_meta.push((c.id.clone(), archetype));
            settlements.push(Settlement {
                display_name: procedural_name(seed, &c.id, c.tier),
                tier: c.tier,
                fixed: false,
                atlas_site_id: None,
                x: c.x,
                z: c.z,
                radius_m: c.radius_m,
                elevation_m: c.probe.height_m,
                biome_id: c.probe.biome.id_str(),
                identity,
                transport_role: if c.tier == SettlementTier::PostStation {
                    TransportRole::Waystation
                } else {
                    TransportRole::Spur
                },
                economy: c.economy,
                population,
                facilities: facilities(c.tier, population, None, c.probe.near_water, c.economy),
                supply: supply_hook(&c.id, c.tier, population, &produces),
                layout: SettlementLayout::default(),
                road_id: c.road_id.clone(),
                survey: Some(c.probe),
                id: c.id,
            });
        }

        // Settlement `i` is network node `i`; node 0 is the first capital. Procedural
        // sites stranded by open water (islands, sea-cut spits) are pruned and the graph
        // rebuilt. Removing whole stranded components never disconnects the remainder.
        let mut network = TransportNetwork::build(&surveyor, &settlements);
        let reach = network.reachable_from(0);
        let isolated_pruned: Vec<String> = settlements
            .iter()
            .enumerate()
            .filter(|&(i, s)| !s.fixed && !reach[i])
            .map(|(_, s)| s.id.clone())
            .collect();
        if !isolated_pruned.is_empty() {
            settlements.retain(|s| !isolated_pruned.contains(&s.id));
            network = TransportNetwork::build(&surveyor, &settlements);
        }

        // Finalize procedural settlement layouts against live terrain contours and the
        // resolved external corridor approach bearings so internal village lanes meet
        // regional roads seamlessly and every pad steps along the hillside gradient.
        for s in &mut settlements {
            if s.fixed {
                continue;
            }
            let archetype = proc_meta
                .iter()
                .find(|(id, _)| id == &s.id)
                .map_or(HamletArchetype::HamletAgrarian, |(_, a)| *a);
            let biome = s
                .survey
                .map_or_else(|| archetype.default_biome(), |p| p.biome);
            let approach_bearings = network.approach_bearings_for(&s.id);
            s.layout = procedural_layout_on_terrain(
                seed,
                &s.id,
                s.tier,
                [s.x, s.z],
                s.radius_m,
                archetype,
                biome,
                &approach_bearings,
                &surveyor,
            );
        }
        let mut trade_routes = Vec::new();
        let capitals: Vec<&Settlement> =
            settlements.iter().filter(|s| s.tier == SettlementTier::Capital).collect();
        for (i, a) in capitals.iter().enumerate() {
            for b in &capitals[i + 1..] {
                trade_routes.push(network.trade_route(&a.id, &b.id));
            }
        }
        for town in settlements.iter().filter(|s| s.tier == SettlementTier::Town) {
            let best = capitals
                .iter()
                .map(|c| network.trade_route(&town.id, &c.id))
                .filter(|r| r.connected)
                .min_by(|a, b| a.length_m.total_cmp(&b.length_m));
            trade_routes.push(best.unwrap_or_else(|| {
                network.trade_route(&town.id, capitals.first().map_or("", |c| c.id.as_str()))
            }));
        }

        Self {
            version: SETTLEMENT_SOLVER_VERSION,
            seed,
            quality,
            bounds: chart.bounds,
            area_km2: chart.area_km2(),
            settlements,
            network,
            trade_routes,
            landform_exclusions: surveyor.exclusions().to_vec(),
            isolated_pruned,
        }
    }

    pub fn settlement(&self, id: &str) -> Option<&Settlement> {
        self.settlements.iter().find(|s| s.id == id)
    }

    pub fn settlements_of_tier(&self, tier: SettlementTier) -> impl Iterator<Item = &Settlement> {
        self.settlements.iter().filter(move |s| s.tier == tier)
    }

    pub fn settlements_of_biome<'a>(
        &'a self,
        biome_id: &'a str,
    ) -> impl Iterator<Item = &'a Settlement> + 'a {
        self.settlements
            .iter()
            .filter(move |s| s.biome_id == biome_id)
    }

    /// Settlement whose footprint contains `(x, z)` (footprints never overlap).
    pub fn settlement_at(&self, x: f64, z: f64) -> Option<&Settlement> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        self.settlements.iter().find(|s| s.contains(x, z))
    }

    /// Evaluate per-plot terraced elevation at `(x, z)` given `natural_height_m`.
    /// Outside individual building/courtyard/agricultural pads and their narrow contour
    /// blend skirts, returns `natural_height_m` untouched (no macro plateau flattening).
    pub fn sample_terraced_elevation(&self, x: f64, z: f64, natural_height_m: f64) -> f64 {
        let Some(s) = self.settlement_at(x, z) else {
            return natural_height_m;
        };
        match &s.layout.terracing {
            Some(plan) => plan.sample_terraced_elevation(natural_height_m, x, z),
            None => natural_height_m,
        }
    }

    /// Nearest settlement center, optionally restricted to one tier; ties keep list order.
    pub fn nearest_settlement(
        &self,
        x: f64,
        z: f64,
        tier: Option<SettlementTier>,
    ) -> Option<(&Settlement, f64)> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        let mut best: Option<(&Settlement, f64)> = None;
        for s in self.settlements.iter().filter(|s| tier.is_none_or(|t| s.tier == t)) {
            let d = dist(s.center(), [x, z]);
            if best.is_none_or(|(_, b)| d < b) {
                best = Some((s, d));
            }
        }
        best
    }

    /// District or zone owning `(x, z)` inside a settlement footprint.
    pub fn district_at(&self, x: f64, z: f64) -> Option<DistrictHit> {
        let s = self.settlement_at(x, z)?;
        let r = dist(s.center(), [x, z]);
        let b = bearing_deg(s.center(), [x, z]);
        let d = s
            .layout
            .districts
            .iter()
            .find(|d| d.contains_polar(b, r))
            .or_else(|| s.layout.districts.last())?;
        Some(DistrictHit {
            settlement_id: s.id.clone(),
            tier: s.tier,
            district_id: d.id.clone(),
            archetype: d.archetype,
            distance_m: r,
            bearing_deg: b,
        })
    }

    /// Authoritative [`SettlementDistrictProfile`] at `(x, z)` when inside a settlement footprint.
    pub fn district_profile_at(
        &self,
        x: f64,
        z: f64,
    ) -> Option<(String, String, SettlementDistrictProfile)> {
        let s = self.settlement_at(x, z)?;
        let r = dist(s.center(), [x, z]);
        let b = bearing_deg(s.center(), [x, z]);
        let d = s
            .layout
            .districts
            .iter()
            .find(|d| d.contains_polar(b, r))
            .or_else(|| s.layout.districts.last())?;
        Some((
            s.id.clone(),
            d.id.clone(),
            s.district_profile_for(d.archetype),
        ))
    }

    /// Settlements whose centers lie in the half-open region (exactly one tile owns each).
    pub fn settlements_in_region(&self, region: &RegionRect) -> Vec<&Settlement> {
        self.settlements
            .iter()
            .filter(|s| region.contains(s.x, s.z))
            .collect()
    }

    /// Settlements whose footprint disc touches the closed region.
    pub fn settlements_touching_region(&self, region: &RegionRect) -> Vec<&Settlement> {
        self.settlements
            .iter()
            .filter(|s| region.intersects_disc(s.x, s.z, s.radius_m))
            .collect()
    }

    /// Corridor pieces clipped to the closed region, sorted by corridor id then piece.
    pub fn corridors_in_region(&self, region: &RegionRect) -> Vec<CorridorClip> {
        if !region.is_valid() {
            return Vec::new();
        }
        self.network
            .corridors
            .iter()
            .flat_map(|c| c.clip(region))
            .collect()
    }

    /// World-wide service facility totals.
    pub fn facility_inventory(&self) -> Vec<FacilityCount> {
        let mut out: Vec<FacilityCount> = Vec::new();
        for f in self.settlements.iter().flat_map(|s| &s.facilities) {
            match out.iter_mut().find(|o| o.kind == f.kind) {
                Some(o) => o.count += f.count,
                None => out.push(*f),
            }
        }
        out.sort();
        out
    }

    pub fn total_population(&self) -> u64 {
        self.settlements.iter().map(|s| u64::from(s.population)).sum()
    }

    pub fn trade_connected(&self, a: &str, b: &str) -> bool {
        self.network.trade_route(a, b).connected
    }

    pub fn verify_reachability(&self) -> ReachabilityReport {
        self.network.verify(self.settlements.len(), &self.trade_routes)
    }

    /// FNV-1a 64 over the canonical authoritative JSON. Independent of [`QualityTier`].
    pub fn authoritative_digest(&self) -> String {
        let view = DigestView {
            version: self.version,
            seed: self.seed,
            bounds: self.bounds,
            settlements: &self.settlements,
            network: &self.network,
            trade_routes: &self.trade_routes,
            landform_exclusions: &self.landform_exclusions,
            isolated_pruned: &self.isolated_pruned,
        };
        let text = serde_json::to_string(&view).unwrap_or_default();
        format!("{:016x}", hash_str(&text))
    }

    pub fn tier_counts(&self) -> Value {
        let mut counts = serde_json::Map::new();
        for tier in SettlementTier::ALL {
            counts.insert(tier.as_str().into(), json!(self.settlements_of_tier(tier).count()));
        }
        Value::Object(counts)
    }

    /// Compact summary for Godot activation (no per-plot layouts).
    pub fn summary_json(&self) -> Value {
        json!({
            "ok": true,
            "version": self.version,
            "seed": self.seed,
            "quality": self.quality.as_str(),
            "bounds": self.bounds,
            "area_km2": self.area_km2,
            "digest": self.authoritative_digest(),
            "counts": self.tier_counts(),
            "total_population": self.total_population(),
            "corridor_count": self.network.corridors.len(),
            "trade_route_count": self.trade_routes.len(),
            "isolated_pruned": self.isolated_pruned,
            "settlements": self.settlements.iter().map(Settlement::compact).collect::<Vec<_>>(),
        })
    }

    /// Corridor export resampled at the quality-tier pitch.
    pub fn corridors_json(&self) -> Value {
        Value::Array(
            self.network
                .corridors
                .iter()
                .map(|c| {
                    json!({
                        "id": c.id,
                        "kind": c.kind,
                        "grade": c.grade,
                        "surface_zone": c.surface_zone,
                        "zones": c.zones,
                        "width_m": c.width_m,
                        "from_id": c.from_id,
                        "to_id": c.to_id,
                        "road_id": c.road_id,
                        "length_m": c.length_m,
                        "bridge_count": c.bridge_count,
                        "points": c.sampled_points(self.quality),
                    })
                })
                .collect(),
        )
    }
}
