//! Authoritative apex monster ecology, deterministic habitat migration, lair sanctuary
//! retreat (`< 25%` HP), field clue tracking, part-break weakening, and per-slot
//! idempotent carving (M3 Wave 308 Seat 308A).
//!
//! Mirrors `src/domain/hunting/ApexMonsterEcologyService.js`:
//! - 8 canonical hunting biomes, 4 migration stages, 4 clue kinds, 5 breakable part slots.
//! - Limping beasts (`hp * 10_000 < max_hp * 2500`) retreat directly to `LairSanctuary`.
//! - All emitted public ecology ops use only identity-free `encounter_id` and `slot_index`.

use crate::rng::compute_deterministic_hash128;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Exact integer basis-point threshold for limping retreat (25.00% = 2500 bps).
pub const LIMPING_RETREAT_HP_RATIO_BPS: u64 = 2_500;

/// Eight canonical hunting biomes from `ApexMonsterEcologyService.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HuntingBiome {
    TemperateWoodland,
    AlpineSnowline,
    CoastalReefBay,
    DuneRedrock,
    VolcanicScorch,
    SwampMistwood,
    UnderworldDeepCavern,
    SteppeCanyon,
}

/// Four canonical ecological migration stages.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MigrationStage {
    ForagingGrounds,
    WateringShoal,
    RoostingLedge,
    LairSanctuary,
}

/// Four canonical physical ground clue kinds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrackingClueKind {
    Footprint,
    ClawedBark,
    MoltedHusk,
    CrystalSecretion,
}

/// Five canonical breakable monster part slots.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BreakablePartSlot {
    Head,
    Horn,
    Wing,
    Tail,
    Shell,
}

/// Errors produced by apex monster ecology simulation.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum ApexError {
    #[error("identifier must not be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("apex encounter '{0}' already exists")]
    DuplicateEncounter(String),
    #[error("apex encounter '{0}' not found")]
    EncounterNotFound(String),
    #[error("max_hp must be > 0")]
    InvalidMaxHp,
    #[error("apex encounter '{0}' is already defeated")]
    AlreadyDefeated(String),
    #[error("carve node '{carve_node_id}' not found on encounter '{encounter_id}'")]
    CarveNodeNotFound {
        encounter_id: String,
        carve_node_id: String,
    },
    #[error("slot {slot_index} already carved node '{carve_node_id}' on encounter '{encounter_id}'")]
    DuplicateCarve {
        encounter_id: String,
        carve_node_id: String,
        slot_index: u16,
    },
}

/// Public, identity-free ecology delta op.
/// `op`, `entity`, `path`, and `text` reference only `encounter_id` and `slot_index`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicEcologyOp {
    pub op: String,
    pub entity: String,
    pub path: String,
    pub text: String,
    pub encounter_id: String,
    pub slot_index: Option<u16>,
    pub tick: u64,
}

/// Carveable part drop node spawned by a part break or apex defeat.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CarveNode {
    pub carve_node_id: String,
    pub part_slot: BreakablePartSlot,
    pub reward_id: String,
    pub carved_slots: BTreeSet<u16>,
}

/// Active apex monster encounter state.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ApexEncounter {
    pub encounter_id: String,
    pub monster_id: String,
    pub biome: HuntingBiome,
    pub stage: MigrationStage,
    pub max_hp: u64,
    pub current_hp: u64,
    pub limping_retreat: bool,
    pub defeated: bool,
    pub combat_power_bps: u32,
    pub part_hp: BTreeMap<BreakablePartSlot, u64>,
    pub broken_parts: BTreeSet<BreakablePartSlot>,
    pub inspected_clues: BTreeSet<String>,
    pub lair_revealed: bool,
    pub carve_nodes: BTreeMap<String, CarveNode>,
    pub migration_step: u64,
}

/// Outcome of a deterministic migration step.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MigrationOutcome {
    pub encounter_id: String,
    pub from_stage: MigrationStage,
    pub to_stage: MigrationStage,
    pub limping_retreat: bool,
    pub public_op: PublicEcologyOp,
}

/// Outcome of applying part-targeted combat damage.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PartDamageOutcome {
    pub encounter_id: String,
    pub current_hp: u64,
    pub part_broken: bool,
    pub spawned_carve_node_id: Option<String>,
    pub triggered_limping_retreat: bool,
    pub defeated: bool,
    pub public_ops: Vec<PublicEcologyOp>,
}

/// Authoritative apex monster ecology engine.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ApexEcologyEngine {
    encounters: BTreeMap<String, ApexEncounter>,
    public_log: Vec<PublicEcologyOp>,
}

impl ApexEcologyEngine {
    /// Create a fresh apex ecology engine.
    pub fn new() -> Self {
        Self::default()
    }

    /// Spawn a tracked apex monster into a hunting biome starting at `ForagingGrounds`.
    pub fn spawn_apex(
        &mut self,
        encounter_id: &str,
        monster_id: &str,
        biome: HuntingBiome,
        max_hp: u64,
        tick: u64,
    ) -> Result<&ApexEncounter, ApexError> {
        if encounter_id.trim().is_empty() {
            return Err(ApexError::EmptyIdentifier("encounter_id"));
        }
        if monster_id.trim().is_empty() {
            return Err(ApexError::EmptyIdentifier("monster_id"));
        }
        if max_hp == 0 {
            return Err(ApexError::InvalidMaxHp);
        }
        if self.encounters.contains_key(encounter_id) {
            return Err(ApexError::DuplicateEncounter(encounter_id.to_string()));
        }

        let part_threshold = (max_hp / 5).max(1);
        let mut part_hp = BTreeMap::new();
        for slot in [
            BreakablePartSlot::Head,
            BreakablePartSlot::Horn,
            BreakablePartSlot::Wing,
            BreakablePartSlot::Tail,
            BreakablePartSlot::Shell,
        ] {
            part_hp.insert(slot, part_threshold);
        }

        let encounter = ApexEncounter {
            encounter_id: encounter_id.to_string(),
            monster_id: monster_id.to_string(),
            biome,
            stage: MigrationStage::ForagingGrounds,
            max_hp,
            current_hp: max_hp,
            limping_retreat: false,
            defeated: false,
            combat_power_bps: 10_000,
            part_hp,
            broken_parts: BTreeSet::new(),
            inspected_clues: BTreeSet::new(),
            lair_revealed: false,
            carve_nodes: BTreeMap::new(),
            migration_step: 0,
        };

        self.public_log.push(PublicEcologyOp {
            op: "custom.ecology.beast.spawned".to_string(),
            entity: format!("enc_{encounter_id}_apex"),
            path: format!("/encounters/{encounter_id}/ecology/spawn"),
            text: format!("Encounter {encounter_id} apex presence detected at foraging_grounds"),
            encounter_id: encounter_id.to_string(),
            slot_index: None,
            tick,
        });

        self.encounters.insert(encounter_id.to_string(), encounter);
        self.encounters
            .get(encounter_id)
            .ok_or_else(|| ApexError::EncounterNotFound(encounter_id.to_string()))
    }

    /// Record inspection of a physical ground clue by `slot_index`.
    /// Collecting 3+ distinct clues reveals the `LairSanctuary` and weak-point slots.
    pub fn inspect_clue(
        &mut self,
        encounter_id: &str,
        clue_id: &str,
        kind: TrackingClueKind,
        slot_index: u16,
        tick: u64,
    ) -> Result<(usize, bool), ApexError> {
        if clue_id.trim().is_empty() {
            return Err(ApexError::EmptyIdentifier("clue_id"));
        }
        let enc = self
            .encounters
            .get_mut(encounter_id)
            .ok_or_else(|| ApexError::EncounterNotFound(encounter_id.to_string()))?;

        enc.inspected_clues.insert(clue_id.to_string());
        if enc.inspected_clues.len() >= 3 {
            enc.lair_revealed = true;
        }
        let count = enc.inspected_clues.len();
        let revealed = enc.lair_revealed;

        self.public_log.push(PublicEcologyOp {
            op: "custom.ecology.beast.clue_inspected".to_string(),
            entity: format!("enc_{encounter_id}_slot_{slot_index}"),
            path: format!("/encounters/{encounter_id}/clues/{clue_id}"),
            text: format!(
                "Encounter {encounter_id} slot {slot_index} inspected clue {kind:?} ({count})"
            ),
            encounter_id: encounter_id.to_string(),
            slot_index: Some(slot_index),
            tick,
        });

        Ok((count, revealed))
    }

    /// Step deterministic ecological migration for an active apex monster.
    /// Limping beasts (`< 25%` HP) retreat directly to `LairSanctuary` and hold there.
    pub fn step_migration(
        &mut self,
        encounter_id: &str,
        world_seed: &str,
        tick: u64,
    ) -> Result<MigrationOutcome, ApexError> {
        if world_seed.trim().is_empty() {
            return Err(ApexError::EmptyIdentifier("world_seed"));
        }
        let enc = self
            .encounters
            .get_mut(encounter_id)
            .ok_or_else(|| ApexError::EncounterNotFound(encounter_id.to_string()))?;

        if enc.defeated {
            return Err(ApexError::AlreadyDefeated(encounter_id.to_string()));
        }

        let from_stage = enc.stage;
        enc.migration_step = enc.migration_step.saturating_add(1);

        let is_limping = enc.current_hp.saturating_mul(10_000)
            < enc.max_hp.saturating_mul(LIMPING_RETREAT_HP_RATIO_BPS);

        let to_stage = if is_limping || enc.limping_retreat {
            enc.limping_retreat = true;
            MigrationStage::LairSanctuary
        } else {
            let patrol = [
                MigrationStage::ForagingGrounds,
                MigrationStage::WateringShoal,
                MigrationStage::RoostingLedge,
            ];
            let digest = compute_deterministic_hash128(&format!(
                "{world_seed}::ecology::{encounter_id}::step::{}",
                enc.migration_step
            ));
            let first_byte = u8::from_str_radix(&digest[..2], 16).unwrap_or(0);
            let candidates: Vec<MigrationStage> = patrol
                .into_iter()
                .filter(|stage| *stage != from_stage)
                .collect();
            candidates[(usize::from(first_byte)) % candidates.len()]
        };

        enc.stage = to_stage;
        let public_op = PublicEcologyOp {
            op: "custom.ecology.beast.migrated".to_string(),
            entity: format!("enc_{encounter_id}_apex"),
            path: format!("/encounters/{encounter_id}/ecology/migration/{}", enc.migration_step),
            text: format!(
                "Encounter {encounter_id} migrated from {from_stage:?} to {to_stage:?}"
            ),
            encounter_id: encounter_id.to_string(),
            slot_index: None,
            tick,
        };
        self.public_log.push(public_op.clone());

        Ok(MigrationOutcome {
            encounter_id: encounter_id.to_string(),
            from_stage,
            to_stage,
            limping_retreat: enc.limping_retreat,
            public_op,
        })
    }

    /// Apply damage to a specific part slot, triggering part break weakening, `< 25%` limping
    /// retreat to `LairSanctuary`, or apex defeat at 0 HP.
    pub fn apply_part_damage(
        &mut self,
        encounter_id: &str,
        part_slot: BreakablePartSlot,
        damage: u64,
        slot_index: u16,
        part_reward_id: &str,
        tick: u64,
    ) -> Result<PartDamageOutcome, ApexError> {
        let enc = self
            .encounters
            .get_mut(encounter_id)
            .ok_or_else(|| ApexError::EncounterNotFound(encounter_id.to_string()))?;

        if enc.defeated {
            return Err(ApexError::AlreadyDefeated(encounter_id.to_string()));
        }

        enc.current_hp = enc.current_hp.saturating_sub(damage);
        let mut public_ops = Vec::new();
        let mut part_broken = false;
        let mut spawned_carve_node_id = None;

        if !enc.broken_parts.contains(&part_slot) {
            if let Some(rem) = enc.part_hp.get_mut(&part_slot) {
                *rem = rem.saturating_sub(damage);
                if *rem == 0 {
                    enc.broken_parts.insert(part_slot);
                    enc.combat_power_bps = enc.combat_power_bps.saturating_sub(1_250).max(5_000);
                    part_broken = true;

                    let node_id = format!("carve_{encounter_id}_{part_slot:?}").to_ascii_lowercase();
                    enc.carve_nodes.insert(
                        node_id.clone(),
                        CarveNode {
                            carve_node_id: node_id.clone(),
                            part_slot,
                            reward_id: part_reward_id.to_string(),
                            carved_slots: BTreeSet::new(),
                        },
                    );
                    spawned_carve_node_id = Some(node_id.clone());

                    let op = PublicEcologyOp {
                        op: "custom.ecology.beast.part_broken".to_string(),
                        entity: format!("enc_{encounter_id}_slot_{slot_index}"),
                        path: format!("/encounters/{encounter_id}/parts/{node_id}"),
                        text: format!(
                            "Encounter {encounter_id} slot {slot_index} broke part {part_slot:?}"
                        ),
                        encounter_id: encounter_id.to_string(),
                        slot_index: Some(slot_index),
                        tick,
                    };
                    self.public_log.push(op.clone());
                    public_ops.push(op);
                }
            }
        }

        let mut triggered_limping_retreat = false;
        if enc.current_hp == 0 {
            enc.defeated = true;
            let body_node_id = format!("carve_{encounter_id}_body");
            enc.carve_nodes.entry(body_node_id.clone()).or_insert(CarveNode {
                carve_node_id: body_node_id,
                part_slot: BreakablePartSlot::Shell,
                reward_id: part_reward_id.to_string(),
                carved_slots: BTreeSet::new(),
            });
            let op = PublicEcologyOp {
                op: "custom.ecology.beast.defeated".to_string(),
                entity: format!("enc_{encounter_id}_slot_{slot_index}"),
                path: format!("/encounters/{encounter_id}/defeated"),
                text: format!("Encounter {encounter_id} defeated by party slot {slot_index}"),
                encounter_id: encounter_id.to_string(),
                slot_index: Some(slot_index),
                tick,
            };
            self.public_log.push(op.clone());
            public_ops.push(op);
        } else if !enc.limping_retreat
            && enc.current_hp.saturating_mul(10_000)
                < enc.max_hp.saturating_mul(LIMPING_RETREAT_HP_RATIO_BPS)
        {
            enc.limping_retreat = true;
            enc.stage = MigrationStage::LairSanctuary;
            triggered_limping_retreat = true;
            let op = PublicEcologyOp {
                op: "custom.ecology.beast.migrated".to_string(),
                entity: format!("enc_{encounter_id}_apex"),
                path: format!("/encounters/{encounter_id}/ecology/limping_retreat"),
                text: format!("Encounter {encounter_id} retreated limping to lair_sanctuary"),
                encounter_id: encounter_id.to_string(),
                slot_index: None,
                tick,
            };
            self.public_log.push(op.clone());
            public_ops.push(op);
        }

        Ok(PartDamageOutcome {
            encounter_id: encounter_id.to_string(),
            current_hp: enc.current_hp,
            part_broken,
            spawned_carve_node_id,
            triggered_limping_retreat,
            defeated: enc.defeated,
            public_ops,
        })
    }

    /// Per-slot idempotent carving on a spawned carve node.
    pub fn carve_node(
        &mut self,
        encounter_id: &str,
        carve_node_id: &str,
        slot_index: u16,
        tick: u64,
    ) -> Result<String, ApexError> {
        let enc = self
            .encounters
            .get_mut(encounter_id)
            .ok_or_else(|| ApexError::EncounterNotFound(encounter_id.to_string()))?;

        let node = enc
            .carve_nodes
            .get_mut(carve_node_id)
            .ok_or_else(|| ApexError::CarveNodeNotFound {
                encounter_id: encounter_id.to_string(),
                carve_node_id: carve_node_id.to_string(),
            })?;

        if !node.carved_slots.insert(slot_index) {
            return Err(ApexError::DuplicateCarve {
                encounter_id: encounter_id.to_string(),
                carve_node_id: carve_node_id.to_string(),
                slot_index,
            });
        }

        let reward_id = node.reward_id.clone();
        self.public_log.push(PublicEcologyOp {
            op: "custom.ecology.beast.carved".to_string(),
            entity: format!("enc_{encounter_id}_slot_{slot_index}"),
            path: format!("/encounters/{encounter_id}/carve/{carve_node_id}/slot/{slot_index}"),
            text: format!(
                "Encounter {encounter_id} slot {slot_index} carved node {carve_node_id}"
            ),
            encounter_id: encounter_id.to_string(),
            slot_index: Some(slot_index),
            tick,
        });

        Ok(reward_id)
    }

    /// Look up an apex encounter by ID.
    pub fn get(&self, encounter_id: &str) -> Option<&ApexEncounter> {
        self.encounters.get(encounter_id)
    }

    /// Read all public ecology ops emitted so far.
    pub fn public_log(&self) -> &[PublicEcologyOp] {
        &self.public_log
    }
}
