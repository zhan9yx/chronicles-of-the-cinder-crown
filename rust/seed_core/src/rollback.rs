//! Deterministic world rollback and shadow replay engine (Blueprint §3.5, Seat 411B).
//!
//! Guarantees:
//! - Verifies per-domain state hashes (`world`, `economy`, `fluid_mass_mg`, `quests`, `rng_state`),
//!   RNG stream cursors, and in-flight command queues before replaying.
//! - Replays only `accepted_log` commands in `(checkpoint.tick, target_tick]` into an isolated
//!   [`ShadowWorld`] without mutating live state.
//! - Atomically increments `world_epoch` on commit so stale commands from prior epochs are rejected.

use crc32fast::Hasher as Crc32Hasher;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Per-domain deterministic hex digests sealed at every checkpoint and shadow commit.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DomainHashes {
    pub world: String,
    pub economy: String,
    pub fluid_mass_mg: String,
    pub quests: String,
    pub rng_state: String,
}

/// Deterministic RNG seed and per-stream cursor table.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct RngCursorState {
    pub world_seed: u64,
    pub stream_cursors: BTreeMap<String, u64>,
}

/// Scheduled or in-flight command preserved across checkpoints and rollback replay.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InFlightCommand {
    pub command_id: String,
    pub epoch: u64,
    pub scheduled_tick: u64,
    pub domain: String,
    pub payload_digest: String,
}

/// Canonical multi-domain world state snapshot used by rollback, reconciliation, and branches.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct WorldStateSnapshot {
    pub world_cells_rev: u64,
    pub economy_balances_minor: BTreeMap<String, i64>,
    pub total_fluid_mass_mg: u64,
    pub fluid_region_mass_mg: BTreeMap<String, u64>,
    pub quest_states: BTreeMap<String, String>,
    pub rng: RngCursorState,
    pub in_flight_queue: Vec<InFlightCommand>,
}

/// Sealed checkpoint anchored at a specific `(tick, world_epoch)` with per-domain digests.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldRollbackCheckpoint {
    pub checkpoint_id: String,
    pub tick: u64,
    pub world_epoch: u64,
    pub state: WorldStateSnapshot,
    pub domain_hashes: DomainHashes,
}

/// Deterministic replayable state mutations recorded in the accepted command log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum CommandEffect {
    TransferCurrency {
        from_account: String,
        to_account: String,
        amount_minor: i64,
    },
    ShiftFluidMass {
        from_region: String,
        to_region: String,
        mass_mg: u64,
    },
    AdvanceQuest {
        quest_id: String,
        new_state: String,
    },
    AdvanceRng {
        stream: String,
        steps: u64,
    },
    BumpWorldRev {
        delta: u64,
    },
    EnqueueInFlight(InFlightCommand),
    ResolveInFlight {
        command_id: String,
    },
}

/// An accepted deterministic command entry from the authoritative simulation log.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AcceptedCommand {
    pub seq: u64,
    pub tick: u64,
    pub epoch: u64,
    pub command_id: String,
    pub effect: CommandEffect,
}

/// Isolated shadow world reconstructed by [`restore_to`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShadowWorld {
    pub checkpoint_id: String,
    pub base_tick: u64,
    pub current_tick: u64,
    pub source_epoch: u64,
    pub pending_epoch: u64,
    pub replayed_seqs: Vec<u64>,
    pub state: WorldStateSnapshot,
    pub domain_hashes: DomainHashes,
}

/// Live authoritative world session that commits shadow worlds atomically with epoch fencing.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LiveWorldSession {
    pub current_tick: u64,
    pub world_epoch: u64,
    pub state: WorldStateSnapshot,
    pub domain_hashes: DomainHashes,
}

/// Structured errors returned by rollback verification, replay, and atomic commit.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum RollbackError {
    #[error("domain hash mismatch for '{domain}': expected '{expected}', computed '{actual}'")]
    DomainHashMismatch {
        domain: String,
        expected: String,
        actual: String,
    },
    #[error("target_tick ({target_tick}) precedes checkpoint tick ({checkpoint_tick})")]
    TargetBeforeCheckpoint {
        checkpoint_tick: u64,
        target_tick: u64,
    },
    #[error("non-monotonic accepted log seq: prev {prev_seq}, current {seq}")]
    NonMonotonicLogSeq { prev_seq: u64, seq: u64 },
    #[error("stale command epoch {command_epoch}; active world_epoch is {current_epoch}")]
    StaleEpoch {
        command_epoch: u64,
        current_epoch: u64,
    },
    #[error("insufficient balance on '{account}': available {available}, requested {requested}")]
    InsufficientBalance {
        account: String,
        available: i64,
        requested: i64,
    },
    #[error("insufficient fluid mass in '{region}': available {available_mg} mg, requested {requested_mg} mg")]
    InsufficientFluidMass {
        region: String,
        available_mg: u64,
        requested_mg: u64,
    },
    #[error("invalid negative amount: {amount}")]
    InvalidAmount { amount: i64 },
    #[error("in-flight command not found: '{command_id}'")]
    UnknownInFlightCommand { command_id: String },
    #[error("epoch mismatch on shadow commit: live epoch {live_epoch}, shadow source {shadow_source_epoch}")]
    CommitEpochMismatch {
        live_epoch: u64,
        shadow_source_epoch: u64,
    },
    #[error("serialization failure: {0}")]
    Serialization(String),
}

fn digest_json<T: Serialize>(label: &str, value: &T) -> Result<String, RollbackError> {
    let bytes = serde_json::to_vec(value)
        .map_err(|err| RollbackError::Serialization(err.to_string()))?;
    let mut hasher = Crc32Hasher::new();
    hasher.update(label.as_bytes());
    hasher.update(&[0u8]);
    hasher.update(&bytes);
    let crc = hasher.finalize();

    // Secondary 64-bit FNV-1a mix for wider collision resistance without external crates.
    let mut fnv: u64 = 0xcbf29ce484222325;
    for b in label.as_bytes().iter().chain(bytes.iter()) {
        fnv ^= u64::from(*b);
        fnv = fnv.wrapping_mul(0x100000001b3);
    }
    Ok(format!("{crc:08x}{fnv:016x}"))
}

/// Computes deterministic per-domain hashes for a [`WorldStateSnapshot`].
pub fn compute_domain_hashes(state: &WorldStateSnapshot) -> Result<DomainHashes, RollbackError> {
    let world_view = (state.world_cells_rev, &state.in_flight_queue);
    let fluid_view = (state.total_fluid_mass_mg, &state.fluid_region_mass_mg);
    Ok(DomainHashes {
        world: digest_json("world", &world_view)?,
        economy: digest_json("economy", &state.economy_balances_minor)?,
        fluid_mass_mg: digest_json("fluid_mass_mg", &fluid_view)?,
        quests: digest_json("quests", &state.quest_states)?,
        rng_state: digest_json("rng_state", &state.rng)?,
    })
}

/// Verifies every domain digest in `expected` against `computed`.
pub fn verify_domain_hashes(
    expected: &DomainHashes,
    computed: &DomainHashes,
) -> Result<(), RollbackError> {
    if expected.world != computed.world {
        return Err(RollbackError::DomainHashMismatch {
            domain: "world".to_string(),
            expected: expected.world.clone(),
            actual: computed.world.clone(),
        });
    }
    if expected.economy != computed.economy {
        return Err(RollbackError::DomainHashMismatch {
            domain: "economy".to_string(),
            expected: expected.economy.clone(),
            actual: computed.economy.clone(),
        });
    }
    if expected.fluid_mass_mg != computed.fluid_mass_mg {
        return Err(RollbackError::DomainHashMismatch {
            domain: "fluid_mass_mg".to_string(),
            expected: expected.fluid_mass_mg.clone(),
            actual: computed.fluid_mass_mg.clone(),
        });
    }
    if expected.quests != computed.quests {
        return Err(RollbackError::DomainHashMismatch {
            domain: "quests".to_string(),
            expected: expected.quests.clone(),
            actual: computed.quests.clone(),
        });
    }
    if expected.rng_state != computed.rng_state {
        return Err(RollbackError::DomainHashMismatch {
            domain: "rng_state".to_string(),
            expected: expected.rng_state.clone(),
            actual: computed.rng_state.clone(),
        });
    }
    Ok(())
}

impl WorldRollbackCheckpoint {
    /// Captures and seals a new [`WorldRollbackCheckpoint`] with computed per-domain hashes.
    pub fn capture(
        checkpoint_id: impl Into<String>,
        tick: u64,
        world_epoch: u64,
        state: WorldStateSnapshot,
    ) -> Result<Self, RollbackError> {
        let domain_hashes = compute_domain_hashes(&state)?;
        Ok(Self {
            checkpoint_id: checkpoint_id.into(),
            tick,
            world_epoch,
            state,
            domain_hashes,
        })
    }

    /// Recomputes and verifies all 5 domain hashes against the checkpoint state.
    pub fn verify_integrity(&self) -> Result<(), RollbackError> {
        let computed = compute_domain_hashes(&self.state)?;
        verify_domain_hashes(&self.domain_hashes, &computed)
    }
}

/// Applies one deterministic [`CommandEffect`] to `state`.
pub fn apply_command_effect(
    state: &mut WorldStateSnapshot,
    effect: &CommandEffect,
) -> Result<(), RollbackError> {
    match effect {
        CommandEffect::TransferCurrency {
            from_account,
            to_account,
            amount_minor,
        } => {
            if *amount_minor < 0 {
                return Err(RollbackError::InvalidAmount {
                    amount: *amount_minor,
                });
            }
            let available = *state.economy_balances_minor.get(from_account).unwrap_or(&0);
            if available < *amount_minor {
                return Err(RollbackError::InsufficientBalance {
                    account: from_account.clone(),
                    available,
                    requested: *amount_minor,
                });
            }
            let from_next = available.saturating_sub(*amount_minor);
            state
                .economy_balances_minor
                .insert(from_account.clone(), from_next);
            let to_cur = *state.economy_balances_minor.get(to_account).unwrap_or(&0);
            state
                .economy_balances_minor
                .insert(to_account.clone(), to_cur.saturating_add(*amount_minor));
        }
        CommandEffect::ShiftFluidMass {
            from_region,
            to_region,
            mass_mg,
        } => {
            let available_mg = *state.fluid_region_mass_mg.get(from_region).unwrap_or(&0);
            if available_mg < *mass_mg {
                return Err(RollbackError::InsufficientFluidMass {
                    region: from_region.clone(),
                    available_mg,
                    requested_mg: *mass_mg,
                });
            }
            state
                .fluid_region_mass_mg
                .insert(from_region.clone(), available_mg - *mass_mg);
            let to_cur = *state.fluid_region_mass_mg.get(to_region).unwrap_or(&0);
            state
                .fluid_region_mass_mg
                .insert(to_region.clone(), to_cur.saturating_add(*mass_mg));
            // Total integer-mg fluid mass across all regions remains strictly conserved.
            state.total_fluid_mass_mg = state
                .fluid_region_mass_mg
                .values()
                .copied()
                .fold(0u64, u64::saturating_add);
        }
        CommandEffect::AdvanceQuest {
            quest_id,
            new_state,
        } => {
            state
                .quest_states
                .insert(quest_id.clone(), new_state.clone());
        }
        CommandEffect::AdvanceRng { stream, steps } => {
            let cur = *state.rng.stream_cursors.get(stream).unwrap_or(&0);
            state
                .rng
                .stream_cursors
                .insert(stream.clone(), cur.saturating_add(*steps));
        }
        CommandEffect::BumpWorldRev { delta } => {
            state.world_cells_rev = state.world_cells_rev.saturating_add(*delta);
        }
        CommandEffect::EnqueueInFlight(cmd) => {
            state.in_flight_queue.push(cmd.clone());
        }
        CommandEffect::ResolveInFlight { command_id } => {
            let pos = state
                .in_flight_queue
                .iter()
                .position(|c| c.command_id == *command_id)
                .ok_or_else(|| RollbackError::UnknownInFlightCommand {
                    command_id: command_id.clone(),
                })?;
            state.in_flight_queue.remove(pos);
        }
    }
    Ok(())
}

/// Reconstructs an isolated [`ShadowWorld`] by verifying `checkpoint` per-domain hashes
/// and deterministically replaying `accepted_log` entries in `(checkpoint.tick, target_tick]`.
pub fn restore_to(
    checkpoint: &WorldRollbackCheckpoint,
    target_tick: u64,
    accepted_log: &[AcceptedCommand],
) -> Result<ShadowWorld, RollbackError> {
    if target_tick < checkpoint.tick {
        return Err(RollbackError::TargetBeforeCheckpoint {
            checkpoint_tick: checkpoint.tick,
            target_tick,
        });
    }

    checkpoint.verify_integrity()?;

    let mut shadow_state = checkpoint.state.clone();
    let mut replayed_seqs = Vec::new();
    let mut prev_seq: Option<u64> = None;

    for entry in accepted_log {
        if let Some(prev) = prev_seq {
            if entry.seq <= prev {
                return Err(RollbackError::NonMonotonicLogSeq {
                    prev_seq: prev,
                    seq: entry.seq,
                });
            }
        }
        prev_seq = Some(entry.seq);

        if entry.tick <= checkpoint.tick || entry.tick > target_tick {
            continue;
        }
        if entry.epoch != checkpoint.world_epoch {
            return Err(RollbackError::StaleEpoch {
                command_epoch: entry.epoch,
                current_epoch: checkpoint.world_epoch,
            });
        }

        apply_command_effect(&mut shadow_state, &entry.effect)?;
        replayed_seqs.push(entry.seq);
    }

    let domain_hashes = compute_domain_hashes(&shadow_state)?;
    let pending_epoch = checkpoint.world_epoch.saturating_add(1);

    Ok(ShadowWorld {
        checkpoint_id: checkpoint.checkpoint_id.clone(),
        base_tick: checkpoint.tick,
        current_tick: target_tick,
        source_epoch: checkpoint.world_epoch,
        pending_epoch,
        replayed_seqs,
        state: shadow_state,
        domain_hashes,
    })
}

impl LiveWorldSession {
    /// Initializes a live session from a verified checkpoint.
    pub fn from_checkpoint(checkpoint: &WorldRollbackCheckpoint) -> Result<Self, RollbackError> {
        checkpoint.verify_integrity()?;
        Ok(Self {
            current_tick: checkpoint.tick,
            world_epoch: checkpoint.world_epoch,
            state: checkpoint.state.clone(),
            domain_hashes: checkpoint.domain_hashes.clone(),
        })
    }

    /// Atomically commits a verified [`ShadowWorld`] and bumps `world_epoch` so stale commands
    /// from earlier epochs are rejected. Zero partial state mutation occurs on error.
    pub fn commit_shadow_world(&mut self, shadow: ShadowWorld) -> Result<u64, RollbackError> {
        if shadow.source_epoch != self.world_epoch {
            return Err(RollbackError::CommitEpochMismatch {
                live_epoch: self.world_epoch,
                shadow_source_epoch: shadow.source_epoch,
            });
        }
        let recomputed = compute_domain_hashes(&shadow.state)?;
        verify_domain_hashes(&shadow.domain_hashes, &recomputed)?;

        self.current_tick = shadow.current_tick;
        self.world_epoch = shadow.pending_epoch;
        self.state = shadow.state;
        self.domain_hashes = shadow.domain_hashes;
        Ok(self.world_epoch)
    }

    /// Applies an authoritative live command only if its `epoch` matches the active `world_epoch`.
    pub fn accept_live_command(&mut self, cmd: &AcceptedCommand) -> Result<(), RollbackError> {
        if cmd.epoch != self.world_epoch {
            return Err(RollbackError::StaleEpoch {
                command_epoch: cmd.epoch,
                current_epoch: self.world_epoch,
            });
        }
        let mut next_state = self.state.clone();
        apply_command_effect(&mut next_state, &cmd.effect)?;
        let next_hashes = compute_domain_hashes(&next_state)?;
        self.state = next_state;
        self.domain_hashes = next_hashes;
        if cmd.tick > self.current_tick {
            self.current_tick = cmd.tick;
        }
        Ok(())
    }
}
