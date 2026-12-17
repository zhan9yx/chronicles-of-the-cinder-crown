//! GDExtension entry point bridging `seed_core` deterministic voxel and fluid
//! physics into Godot 4.x scenes.

use godot::prelude::*;

pub mod fluid_ledger_node;
pub mod world_node;

struct SeedGdExtension;

// SAFETY: `godot::init::ExtensionLibrary` is an `unsafe trait` required by gdext's
// `#[gdextension]` proc-macro to register the C ABI GDExtension entry symbol.
// All runtime logic in `world_node` and `fluid_ledger_node` is 100% safe Rust.
#[gdextension]
unsafe impl ExtensionLibrary for SeedGdExtension {}
