//! GDExtension entry point bridging `seed_core` deterministic simulation, voxel
//! meshing, fluid physics, ecology AI, combat, and world generation into Godot 4.x scenes.

use godot::prelude::*;

pub mod combat_node;
pub mod fluid_ledger_node;
pub mod hero_fit_node;
mod micro_landscape_node;
pub mod npc_agent_node;
pub mod runtime_node;
pub mod settlement_node;
mod surface_patch_node;
mod trophy;
pub mod voxel_chunk_node;
mod world_asset_index_node;
pub mod world_director_node;
pub mod world_gen_node;
pub mod world_node;

struct SeedGdExtension;

// SAFETY: `godot::init::ExtensionLibrary` is an `unsafe trait` required by gdext's
// `#[gdextension]` proc-macro to register the C ABI GDExtension entry symbol.
// All runtime logic in the exported node modules is 100% safe Rust.
#[gdextension]
unsafe impl ExtensionLibrary for SeedGdExtension {}

include!(concat!(env!("OUT_DIR"), "/generated_gdext_modules.rs"));
pub mod character_motion_node;
pub mod subsystem_hub_node;
mod quest_runtime_node;
