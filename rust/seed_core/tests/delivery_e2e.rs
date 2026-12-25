//! M4-04 Full-Game End-to-End Delivery Regression Suite (`seed_core`).
//!
//! Covers all 5 cross-system delivery pillars from Master Blueprint §5.5 & §11:
//! 1. World determinism & 315 km^2 partition scan (7 landform families x 32 seeds,
//!    5 capitals + 9 towns reachability, cross-border height/relief continuity, zero diorama leaks).
//! 2. Quest graph, factions, alternate paths, failure fallback & multi-ending idempotency.
//! 3. Dual-clock combat replay (`RealTime` <-> `TacticalTurns`) across all 8 enemy archetypes.
//! 4. Causal multi-system crisis loop (flood -> bridge fracture -> route severance -> workshop
//!    shortage -> market spike -> living NPC society adaptation -> repair/replenishment -> recovery
//!    with exact 0 mg water conservation).
//! 5. Atomic transactions, SEED4 binary save/load, forward v0.5-v0.7 migration, rolling checkpoint
//!    fault recovery, and byte-identical SHA-256 world & ledger reload parity.

mod delivery;
