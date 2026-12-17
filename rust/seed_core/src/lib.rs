//! Core deterministic voxel, fluid ledger, hydro, and chemistry engine for
//! Chronicles of the Cinder Crown.

pub mod chemistry;
pub mod cvox;
pub mod fluid_container;
pub mod golden_replay;
pub mod hydro;
pub mod material;
pub mod voxel_field;

pub use chemistry::{ChemistryEvent, ChemistryNode, ChemistryWorld, ElementState, StatusEffect, StatusKind};
pub use cvox::{CvoxError, CvoxHeader, CvoxModel, CvoxPaletteEntry, CVOX_HEADER_BYTES, CVOX_MAGIC, CVOX_VERSION_V1};
pub use fluid_container::{
    ContainerOpening, FillOutcome, FluidContainer, FluidError, FluidKind, FluidLedger, FluidSink,
    FluidSource, OpeningKind, StepOutcome, TransferOutcome, VolumeCurvePoint,
};
pub use golden_replay::{
    FluidContainerFixture, FluidContainerSuite, FluidGoldenFile, GoldenFluidCase,
    GoldenReplayReport, ReplayError, load_json_fixture, replay_fluid_container_fixture,
    replay_fluid_container_suite, verify_fluid_container_fixture,
};
pub use hydro::{HydroBlade, HydroGate, HydroRotor, HydroStepOutput, Vec3};
pub use material::{MaterialError, SemanticMaterial, SemanticMaterialTable};
pub use voxel_field::{
    BRICK_SIZE, BRICK_VOLUME, ColliderBox, VoxelBrick, VoxelCell, VoxelField, WatertightReport,
};
