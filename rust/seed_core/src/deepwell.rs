//! Hundred-Floor Deepwell Labyrinth network, 10 vertical ecological strata, 10 relay safe
//! camps (`10, 20, ..., 100`), 14 outer wilderness side shafts, `enter_floor(run, floor, party)`,
//! cross-floor retreat, and once-only floor chest opening (M3 Wave 308 Seat 308A).
//!
//! Hard invariants:
//! - Floors span `1..=100` across 10 strata (`F01-10` .. `F91-100`).
//! - Public ops (`op`, `entity`, `path`, `text`) reference ONLY identity-free
//!   `encounter_id` and `slot_index` numbers.
//! - Cross-floor retreat permits retreating only to surface (`0`) or an unlocked relay safe
//!   camp at `floor <= run.current_floor`, preserving banked loot and rejecting deeper jumps.
//! - Floor chests delegate to [`LootLedger::open_chest`] so reopening fails closed.

use crate::loot::{ChestOpenReceipt, LootError, LootItemSpec, LootLedger, WorldLootSubset};
use crate::rng::compute_deterministic_hash128;
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;
use thiserror::Error;

/// Total depth of the Hundred-Floor Deepwell Labyrinth.
pub const DEEPWELL_TOTAL_FLOORS: u16 = 100;

/// Ten relay safe camp floors offering extraction, banking, and hoist fast-travel.
pub const DEEPWELL_RELAY_CAMP_FLOORS: [u16; 10] = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

/// Fourteen outer wilderness side shafts connecting surface regions to intermediate strata.
pub const DEEPWELL_OUTER_SIDE_SHAFTS: [(&str, u16); 14] = [
    ("labyrinth_01_old_capital_sunken_necropolis", 4),
    ("labyrinth_02_emerald_giant_root_cavern", 8),
    ("labyrinth_03_sunken_bell_black_marsh_aqueduct", 14),
    ("labyrinth_04_greysail_sea_cave_smuggler_shaft", 18),
    ("labyrinth_05_mistfen_geothermal_glass_sinkhole", 24),
    ("labyrinth_06_frostspine_avalanche_ice_crevasse", 28),
    ("labyrinth_07_dwarven_geothermal_fissure", 35),
    ("labyrinth_08_ironthorn_border_sunken_redoubt", 43),
    ("labyrinth_09_faulted_plateau_golden_ancient_well", 52),
    ("labyrinth_10_ravencrown_sealed_bronze_catacomb", 58),
    ("labyrinth_11_starfall_mesa_astrolabe_chasm", 66),
    ("labyrinth_12_cindercrown_volcanic_mana_abyss", 76),
    ("labyrinth_13_saltflat_karst_swallowhole", 84),
    ("labyrinth_14_rimepeak_glacier_fumarole_well", 93),
];

/// Ten vertical ecological strata covering Floors 1..=100.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeepwellStratum {
    F01To10,
    F11To20,
    F21To30,
    F31To40,
    F41To50,
    F51To60,
    F61To70,
    F71To80,
    F81To90,
    F91To100,
}

impl DeepwellStratum {
    /// Resolve the ecological stratum for any valid floor `1..=100`.
    pub fn for_floor(floor: u16) -> Result<Self, DeepwellError> {
        match floor {
            1..=10 => Ok(Self::F01To10),
            11..=20 => Ok(Self::F11To20),
            21..=30 => Ok(Self::F21To30),
            31..=40 => Ok(Self::F31To40),
            41..=50 => Ok(Self::F41To50),
            51..=60 => Ok(Self::F51To60),
            61..=70 => Ok(Self::F61To70),
            71..=80 => Ok(Self::F71To80),
            81..=90 => Ok(Self::F81To90),
            91..=100 => Ok(Self::F91To100),
            _ => Err(DeepwellError::InvalidFloor(floor)),
        }
    }

    /// Canonical stratum code (`F01-10` .. `F91-100`).
    pub fn code(self) -> &'static str {
        match self {
            Self::F01To10 => "F01-10",
            Self::F11To20 => "F11-20",
            Self::F21To30 => "F21-30",
            Self::F31To40 => "F31-40",
            Self::F41To50 => "F41-50",
            Self::F51To60 => "F51-60",
            Self::F61To70 => "F61-70",
            Self::F71To80 => "F71-80",
            Self::F81To90 => "F81-90",
            Self::F91To100 => "F91-100",
        }
    }
}

/// Errors returned by Deepwell run entry, retreat, shaft unlocking, and chest interactions.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum DeepwellError {
    #[error("identifier must not be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("deepwell floor {0} is out of valid range 1..=100")]
    InvalidFloor(u16),
    #[error("party must contain at least one member")]
    EmptyParty,
    #[error("party has duplicate slot_index {0}")]
    DuplicateSlot(u16),
    #[error("party has no living connected members to enter floor {0}")]
    NoActiveMembers(u16),
    #[error("cannot enter locked floor {target_floor} from current floor {current_floor}")]
    FloorLocked { target_floor: u16, current_floor: u16 },
    #[error("invalid retreat target floor {target_floor} from current floor {current_floor}")]
    InvalidRetreatTarget { target_floor: u16, current_floor: u16 },
    #[error("retreat target floor {0} is not an unlocked relay safe camp or surface (0)")]
    RetreatCampNotUnlocked(u16),
    #[error("unknown outer side shaft '{0}'")]
    UnknownSideShaft(String),
    #[error("must be on connect floor {required_floor} to unlock shaft '{shaft_id}' (current {current_floor})")]
    WrongFloorForShaft {
        shaft_id: String,
        required_floor: u16,
        current_floor: u16,
    },
    #[error("no active floor encounter on run '{0}'")]
    NoActiveEncounter(String),
    #[error("loot error: {0}")]
    Loot(#[from] LootError),
}

/// Single party member slot entering the Deepwell.
/// `private_identity_id` is retained only for private contribution accounting and never emitted
/// into public ops, entities, paths, or text.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PartyMemberSlot {
    pub slot_index: u16,
    pub connected: bool,
    pub alive: bool,
    pub private_identity_id: String,
}

/// Party roster attempting to descend or explore a Deepwell floor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DeepwellParty {
    pub party_id: String,
    pub members: Vec<PartyMemberSlot>,
}

/// Public, identity-free Deepwell operation record.
/// `op`, `entity`, `path`, and `text` use only `encounter_id` and `slot_index`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicDeepwellOp {
    pub op: String,
    pub entity: String,
    pub path: String,
    pub text: String,
    pub encounter_id: String,
    pub floor: u16,
    pub slot_indices: Vec<u16>,
    pub tick: u64,
}

/// Authoritative state of an active Hundred-Floor Deepwell expedition run.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DeepwellRun {
    pub run_id: String,
    pub world_id: String,
    pub world_seed: String,
    pub current_floor: u16,
    pub highest_reached_floor: u16,
    pub unlocked_relay_camps: BTreeSet<u16>,
    pub unlocked_side_shafts: BTreeSet<String>,
    pub cleared_floors: BTreeSet<u16>,
    pub active_encounter_id: Option<String>,
    pub entry_seq: u64,
    pub carried_loot_ids: Vec<String>,
    pub secured_loot_ids: Vec<String>,
    pub sealed_on_retreat_loot_ids: Vec<String>,
    pub public_ops: Vec<PublicDeepwellOp>,
}

impl DeepwellRun {
    /// Start a new Deepwell run at the Grand Freeport collar (floor 0 = surface).
    pub fn new(run_id: &str, world_id: &str, world_seed: &str) -> Result<Self, DeepwellError> {
        if run_id.trim().is_empty() {
            return Err(DeepwellError::EmptyIdentifier("run_id"));
        }
        if world_id.trim().is_empty() {
            return Err(DeepwellError::EmptyIdentifier("world_id"));
        }
        if world_seed.trim().is_empty() {
            return Err(DeepwellError::EmptyIdentifier("world_seed"));
        }
        Ok(Self {
            run_id: run_id.to_string(),
            world_id: world_id.to_string(),
            world_seed: world_seed.to_string(),
            current_floor: 0,
            highest_reached_floor: 0,
            unlocked_relay_camps: BTreeSet::new(),
            unlocked_side_shafts: BTreeSet::new(),
            cleared_floors: BTreeSet::new(),
            active_encounter_id: None,
            entry_seq: 0,
            carried_loot_ids: Vec::new(),
            secured_loot_ids: Vec::new(),
            sealed_on_retreat_loot_ids: Vec::new(),
            public_ops: Vec::new(),
        })
    }

    /// Check whether a floor is a relay safe camp (`10, 20, ..., 100`).
    pub fn is_relay_camp_floor(floor: u16) -> bool {
        DEEPWELL_RELAY_CAMP_FLOORS.contains(&floor)
    }

    /// Look up the connect floor for a named outer wilderness side shaft.
    pub fn side_shaft_connect_floor(shaft_id: &str) -> Option<u16> {
        DEEPWELL_OUTER_SIDE_SHAFTS
            .iter()
            .find(|(id, _)| *id == shaft_id)
            .map(|(_, floor)| *floor)
    }

    fn is_floor_reachable_from_surface_or_current(&self, target_floor: u16) -> bool {
        if target_floor == 1 {
            return true;
        }
        if self.unlocked_relay_camps.contains(&target_floor) {
            return true;
        }
        for shaft_id in &self.unlocked_side_shafts {
            if Self::side_shaft_connect_floor(shaft_id) == Some(target_floor) {
                return true;
            }
        }
        if self.current_floor > 0 && target_floor == self.current_floor.saturating_add(1) {
            return true;
        }
        if self.current_floor > 0 && target_floor <= self.highest_reached_floor {
            return true;
        }
        false
    }
}

/// Receipt returned by [`enter_floor`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FloorEntryReceipt {
    pub encounter_id: String,
    pub floor: u16,
    pub stratum: DeepwellStratum,
    pub active_slot_indices: Vec<u16>,
    pub is_relay_camp: bool,
    pub public_op: PublicDeepwellOp,
}

/// Receipt returned by [`retreat_to_safe_camp`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RetreatReceipt {
    pub from_floor: u16,
    pub to_floor: u16,
    pub preserved_secured_loot_count: usize,
    pub sealed_unbanked_loot_count: usize,
    pub public_op: PublicDeepwellOp,
}

/// Enter a Deepwell floor with a validated party (`enter_floor(run, floor, party)`).
///
/// Validates floor bounds (`1..=100`), reachability via hoist/relay/side-shaft/sequential
/// descent, unique party slot indices, and at least one living connected member.
/// Emits a deterministic identity-free public op using only `encounter_id` and `slot_indices`.
pub fn enter_floor(
    run: &mut DeepwellRun,
    floor: u16,
    party: &DeepwellParty,
) -> Result<FloorEntryReceipt, DeepwellError> {
    let stratum = DeepwellStratum::for_floor(floor)?;
    if party.members.is_empty() {
        return Err(DeepwellError::EmptyParty);
    }

    let mut seen_slots = BTreeSet::new();
    let mut active_slot_indices = Vec::new();
    for member in &party.members {
        if !seen_slots.insert(member.slot_index) {
            return Err(DeepwellError::DuplicateSlot(member.slot_index));
        }
        if member.alive && member.connected {
            active_slot_indices.push(member.slot_index);
        }
    }
    active_slot_indices.sort_unstable();
    if active_slot_indices.is_empty() {
        return Err(DeepwellError::NoActiveMembers(floor));
    }

    if !run.is_floor_reachable_from_surface_or_current(floor) {
        return Err(DeepwellError::FloorLocked {
            target_floor: floor,
            current_floor: run.current_floor,
        });
    }

    run.entry_seq = run.entry_seq.saturating_add(1);
    let hash = compute_deterministic_hash128(&format!(
        "{}::deepwell::{}::floor::{}::seq::{}",
        run.world_seed, run.run_id, floor, run.entry_seq
    ));
    let short_hash: String = hash.chars().take(8).collect();
    let encounter_id = format!("enc_dw_f{floor:03}_{short_hash}");

    run.current_floor = floor;
    if floor > run.highest_reached_floor {
        run.highest_reached_floor = floor;
    }
    run.active_encounter_id = Some(encounter_id.clone());

    let is_relay_camp = DeepwellRun::is_relay_camp_floor(floor);
    let public_op = PublicDeepwellOp {
        op: "custom.deepwell.floor.entered".to_string(),
        entity: format!("enc_{encounter_id}"),
        path: format!("/deepwell/floors/{floor:03}/encounters/{encounter_id}"),
        text: format!(
            "Encounter {encounter_id} entered floor {floor} ({}) with {} active slots",
            stratum.code(),
            active_slot_indices.len()
        ),
        encounter_id: encounter_id.clone(),
        floor,
        slot_indices: active_slot_indices.clone(),
        tick: run.entry_seq,
    };
    run.public_ops.push(public_op.clone());

    Ok(FloorEntryReceipt {
        encounter_id,
        floor,
        stratum,
        active_slot_indices,
        is_relay_camp,
        public_op,
    })
}

/// Mark the current floor cleared; if it is a 10-floor relay camp (`10, 20, ..., 100`),
/// unlock the camp for hoist fast-travel and bank all `carried_loot_ids` into `secured_loot_ids`.
pub fn clear_current_floor(run: &mut DeepwellRun, tick: u64) -> Result<PublicDeepwellOp, DeepwellError> {
    let floor = run.current_floor;
    if floor == 0 || floor > DEEPWELL_TOTAL_FLOORS {
        return Err(DeepwellError::InvalidFloor(floor));
    }
    let encounter_id = run
        .active_encounter_id
        .clone()
        .ok_or_else(|| DeepwellError::NoActiveEncounter(run.run_id.clone()))?;

    run.cleared_floors.insert(floor);
    if DeepwellRun::is_relay_camp_floor(floor) {
        run.unlocked_relay_camps.insert(floor);
        run.secured_loot_ids.append(&mut run.carried_loot_ids);
    }

    let public_op = PublicDeepwellOp {
        op: "custom.deepwell.floor.cleared".to_string(),
        entity: format!("enc_{encounter_id}"),
        path: format!("/deepwell/floors/{floor:03}/cleared"),
        text: format!("Encounter {encounter_id} cleared floor {floor}"),
        encounter_id,
        floor,
        slot_indices: Vec::new(),
        tick,
    };
    run.public_ops.push(public_op.clone());
    Ok(public_op)
}

/// Execute a cross-floor retreat to surface (`0`) or an unlocked relay safe camp (`<= current_floor`).
///
/// Rejects retreating deeper (`target_camp_floor >= run.current_floor`) or to a locked/non-camp floor.
/// Preserves all previously banked `secured_loot_ids`; when retreating from an uncleared mid-stratum
/// floor, unbanked `carried_loot_ids` are deterministically sealed so cross-floor retreat cannot be
/// abused to smuggle unbanked risk drops.
pub fn retreat_to_safe_camp(
    run: &mut DeepwellRun,
    target_camp_floor: u16,
    tick: u64,
) -> Result<RetreatReceipt, DeepwellError> {
    if run.current_floor == 0 || target_camp_floor >= run.current_floor {
        return Err(DeepwellError::InvalidRetreatTarget {
            target_floor: target_camp_floor,
            current_floor: run.current_floor,
        });
    }
    if target_camp_floor != 0 && !run.unlocked_relay_camps.contains(&target_camp_floor) {
        return Err(DeepwellError::RetreatCampNotUnlocked(target_camp_floor));
    }

    let from_floor = run.current_floor;
    let encounter_id = run
        .active_encounter_id
        .take()
        .unwrap_or_else(|| format!("enc_dw_retreat_f{from_floor:03}"));

    // If retreating from a relay safe camp itself, bank carried loot safely;
    // otherwise seal unbanked mid-stratum loot while keeping previously banked loot intact.
    let sealed_count = if DeepwellRun::is_relay_camp_floor(from_floor)
        && run.cleared_floors.contains(&from_floor)
    {
        run.secured_loot_ids.append(&mut run.carried_loot_ids);
        0
    } else {
        let count = run.carried_loot_ids.len();
        run.sealed_on_retreat_loot_ids
            .append(&mut run.carried_loot_ids);
        count
    };

    run.current_floor = target_camp_floor;
    let public_op = PublicDeepwellOp {
        op: "custom.deepwell.retreat.completed".to_string(),
        entity: format!("enc_{encounter_id}"),
        path: format!("/deepwell/retreat/{from_floor:03}/to/{target_camp_floor:03}"),
        text: format!(
            "Encounter {encounter_id} retreated from floor {from_floor} to safe floor {target_camp_floor}"
        ),
        encounter_id,
        floor: target_camp_floor,
        slot_indices: Vec::new(),
        tick,
    };
    run.public_ops.push(public_op.clone());

    Ok(RetreatReceipt {
        from_floor,
        to_floor: target_camp_floor,
        preserved_secured_loot_count: run.secured_loot_ids.len(),
        sealed_unbanked_loot_count: sealed_count,
        public_op,
    })
}

/// Unlock one of the 14 outer wilderness side shafts from inside its connected Deepwell floor.
pub fn unlock_side_shaft(
    run: &mut DeepwellRun,
    shaft_id: &str,
    tick: u64,
) -> Result<PublicDeepwellOp, DeepwellError> {
    let required_floor = DeepwellRun::side_shaft_connect_floor(shaft_id)
        .ok_or_else(|| DeepwellError::UnknownSideShaft(shaft_id.to_string()))?;

    if run.current_floor != required_floor {
        return Err(DeepwellError::WrongFloorForShaft {
            shaft_id: shaft_id.to_string(),
            required_floor,
            current_floor: run.current_floor,
        });
    }

    let encounter_id = run
        .active_encounter_id
        .clone()
        .unwrap_or_else(|| format!("enc_dw_shaft_f{required_floor:03}"));

    run.unlocked_side_shafts.insert(shaft_id.to_string());
    let public_op = PublicDeepwellOp {
        op: "custom.deepwell.shaft.unlocked".to_string(),
        entity: format!("enc_{encounter_id}"),
        path: format!("/deepwell/shafts/{shaft_id}/unlocked"),
        text: format!(
            "Encounter {encounter_id} unlocked side shaft {shaft_id} on floor {required_floor}"
        ),
        encounter_id,
        floor: required_floor,
        slot_indices: Vec::new(),
        tick,
    };
    run.public_ops.push(public_op.clone());
    Ok(public_op)
}

/// Open a chest on the active Deepwell floor, delegating once-only protection to [`LootLedger`].
pub fn open_floor_chest(
    run: &mut DeepwellRun,
    ledger: &mut LootLedger,
    subset: &WorldLootSubset,
    chest_id: &str,
    opener_slot_index: u16,
    tick: u64,
    spec: &LootItemSpec,
) -> Result<ChestOpenReceipt, DeepwellError> {
    let encounter_id = run
        .active_encounter_id
        .clone()
        .ok_or_else(|| DeepwellError::NoActiveEncounter(run.run_id.clone()))?;

    let receipt = ledger.open_chest(
        subset,
        &encounter_id,
        chest_id,
        opener_slot_index,
        tick,
        spec,
    )?;

    run.carried_loot_ids.push(receipt.drop.instance_id.clone());
    run.public_ops.push(PublicDeepwellOp {
        op: "custom.deepwell.chest.opened".to_string(),
        entity: format!("enc_{encounter_id}_slot_{opener_slot_index}"),
        path: format!("/deepwell/floors/{:03}/chests/{chest_id}", run.current_floor),
        text: format!(
            "Encounter {encounter_id} slot {opener_slot_index} opened chest {chest_id}"
        ),
        encounter_id,
        floor: run.current_floor,
        slot_indices: vec![opener_slot_index],
        tick,
    });

    Ok(receipt)
}
