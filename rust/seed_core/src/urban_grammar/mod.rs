//! Systemic Urban Streetwall, Zoned Street Cross-Section, and Focal Plaza Grammar (`M2-06`).
//!
//! Implements Astra Master Blueprint §4.4 B/C:
//! - [`district_profile`]: 7 canonical district archetypes (`harbor`, `market`, `guild`,
//!   `inner_city`, `citadel`, `village`, `outskirts`) covering L01-L20 capital zones and towns.
//! - [`street_grammar`]: zoned street bands (`carriageway`, `gutter`, `curb`, `sidewalk`,
//!   `greenbelt`, `tree_pit`, `frontage`, `shoulder`) aligned with M1-04 `SurfaceZone`.
//! - [`plaza_plan`]: `PlazaPlan` and the deterministic 9-step plaza composition solver.

pub mod capital_masterplan;
pub mod district_profile;
pub mod plaza_plan;
pub mod street_grammar;

pub use capital_masterplan::{
    compile_masterplan_layout, point_in_bounds_xz, validate_masterplan, Aabb3, AuditIssue,
    CapitalMasterplan, CapitalRegistryEntry, CapitalsRegistry, CompiledBuildingPlacement,
    CompiledCapitalLayout, CompiledPropPlacement, LightingRules, MasterplanAuditReport,
    MasterplanBuilding, MasterplanCamera, MasterplanDistrict, MasterplanError, MasterplanPlaza,
    MasterplanProp, MasterplanProtectedVolume, MasterplanRetainingWall, MasterplanRoad,
    PlazaPavingRing, ReservedEventRing, RoadCrossSectionSpec, StreetwallRules, StreetwallSpanSpec,
    WildernessPolicy,
};

pub use district_profile::{
    archetype_for_district_key, capital_landmark_archetype, classify_frontage_tier, profile_for,
    streetwall_policy_for, DistrictArchetype, DistrictUrbanProfile, FocalLandmarkKind,
    FrontageCoverageTier, StreetwallDistrictPolicy,
};
pub use plaza_plan::{
    greyharbor_market_plaza_materialization, materialize_plaza_plan, solve_plaza, Corridor,
    CorridorKind, CorridorQ, FrontageArc, FrontageArcBay, FunctionalLifeCluster, FunctionalSocket,
    LifeClusterKind, LifeClusterMember, PavingRing, PavingRingKind, PavingUvMode,
    PlazaMaterializationPlan, PlazaMaterializationReport, PlazaPlan, PlazaSolveInput,
    PlazaValidationReport, PolygonQ, ReservedEventRingSpec, SurfaceRingBinding,
};
pub use street_grammar::{
    extract_buildable_frontage_spans, BuildableFrontageSpan, CornerTurnSpec,
    ExcludedFrontageInterval, FrontageExclusionKind, FrontageExclusionZone, SocketRole,
    StreetBandSpec, StreetEdgeExtractionResult, StreetFrontageEdgeInput, StreetSectionGrammar,
};
