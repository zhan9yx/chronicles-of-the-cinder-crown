//! Systemic Urban Streetwall, Zoned Street Cross-Section, and Focal Plaza Grammar (`M2-06`).
//!
//! Implements Astra Master Blueprint §4.4 B/C:
//! - [`district_profile`]: 7 canonical district archetypes (`harbor`, `market`, `guild`,
//!   `inner_city`, `citadel`, `village`, `outskirts`) covering L01-L20 capital zones and towns.
//! - [`street_grammar`]: zoned street bands (`carriageway`, `gutter`, `curb`, `sidewalk`,
//!   `greenbelt`, `tree_pit`, `frontage`, `shoulder`) aligned with M1-04 `SurfaceZone`.
//! - [`plaza_plan`]: `PlazaPlan` and the deterministic 9-step plaza composition solver.

pub mod district_profile;
pub mod plaza_plan;
pub mod street_grammar;

pub use district_profile::{
    archetype_for_district_key, capital_landmark_archetype, profile_for, DistrictArchetype,
    DistrictUrbanProfile, FocalLandmarkKind,
};
pub use plaza_plan::{
    solve_plaza, Corridor, CorridorKind, CorridorQ, FrontageArc, FunctionalSocket, PavingRing,
    PavingRingKind, PavingUvMode, PlazaPlan, PlazaSolveInput, PlazaValidationReport, PolygonQ,
};
pub use street_grammar::{SocketRole, StreetBandSpec, StreetSectionGrammar};
