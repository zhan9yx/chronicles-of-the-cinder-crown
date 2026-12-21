//! GDExtension `Node` wrapper exposing `seed_core::seed_subsystem_bridge::SeedSubsystemHub`
//! to Godot 4.7 scenes with deterministic `step_subsystems`, lossless F5/F9
//! `save_state` / `load_state`, and cross-domain command bridges (`world_economy`,
//! `rpg_rules`, `society_ai`, `ecology_evolution`, `quest_warfront`).

use godot::prelude::*;
use seed_core::seed_subsystem_bridge::{SeedSubsystemHub, SubsystemBridgeError};
use seed_core::serde_json::{self, Value};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedSubsystemHubNode {
    base: Base<Node>,
    hub: SeedSubsystemHub,
    reentry_locked: bool,
}

#[godot_api]
impl INode for SeedSubsystemHubNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            hub: SeedSubsystemHub::new_from_seed(20261221),
            reentry_locked: false,
        }
    }
}

fn ok_dict_from_json(value: Value) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("ok", true);
    dict.set("json", value.to_string());
    if let Value::Object(map) = value {
        for (k, v) in map {
            match v {
                Value::Bool(b) => dict.set(k.as_str(), b),
                Value::Number(n) => {
                    if let Some(i) = n.as_i64() {
                        dict.set(k.as_str(), i);
                    } else if let Some(u) = n.as_u64() {
                        dict.set(k.as_str(), u as i64);
                    } else if let Some(f) = n.as_f64() {
                        dict.set(k.as_str(), f);
                    }
                }
                Value::String(s) => dict.set(k.as_str(), s),
                other => dict.set(k.as_str(), other.to_string()),
            }
        }
    }
    dict
}

fn err_dict(err: SubsystemBridgeError) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("ok", false);
    dict.set("error", err.to_string());
    dict
}

#[godot_api]
impl SeedSubsystemHubNode {
    /// Reset and open a deterministic subsystem hub seeded by `world_seed`.
    #[func]
    pub fn open_hub(&mut self, world_seed: i64) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let seed = if world_seed <= 0 {
            20261221_u64
        } else {
            world_seed as u64
        };
        self.hub = SeedSubsystemHub::new_from_seed(seed);
        self.reentry_locked = false;
        true
    }

    /// Deterministically advance all 5 bridged domains by `dt_subticks`
    /// (`720,000,000` sub-ticks = 1.0s; `12,000,000` sub-ticks = 1 60 Hz tick).
    #[func]
    pub fn step_subsystems(&mut self, dt_subticks: i64) -> VarDictionary {
        if self.reentry_locked || dt_subticks < 0 {
            let mut d = VarDictionary::new();
            d.set("ok", false);
            d.set("error", "invalid_step_request");
            return d;
        }
        self.reentry_locked = true;
        let report = self.hub.step_subsystems(dt_subticks as u64);
        self.reentry_locked = false;

        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("tick", report.tick as i64);
        dict.set("ticks_advanced", report.ticks_advanced as i64);
        dict.set("revision", report.revision as i64);
        dict.set("sim_subticks", report.sim_subticks as i64);
        dict.set("day_index", report.day_index as i64);
        dict.set("time_of_day_hours", report.time_of_day_hours);
        dict.set("caravan_progress_01", report.caravan_progress_01);
        dict.set("caravan_trip_count", report.caravan_trip_count as i64);
        dict.set("water_graph_mass_mg", report.water_graph_mass_mg);
        dict.set("active_resident_count", report.active_resident_count as i64);
        dict.set("last_heard_alerts", report.last_heard_alerts as i64);
        dict.set("mature_plot_count", report.mature_plot_count as i64);
        dict.set("warfront_order_count", report.warfront_order_count as i64);
        dict.set("state_digest", report.state_digest);
        dict
    }

    /// Convenience helper stepping by exact integer milliseconds.
    #[func]
    pub fn step_ms(&mut self, dt_ms: i64) -> VarDictionary {
        if dt_ms < 0 {
            let mut d = VarDictionary::new();
            d.set("ok", false);
            d.set("error", "negative_dt_ms");
            return d;
        }
        let report = self.hub.step_ms(dt_ms as u64);
        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("tick", report.tick as i64);
        dict.set("ticks_advanced", report.ticks_advanced as i64);
        dict.set("revision", report.revision as i64);
        dict.set("state_digest", report.state_digest);
        dict
    }

    /// Serialize complete lossless F5 snapshot JSON with canonical digest seal.
    #[func]
    pub fn save_state(&self) -> GString {
        match self.hub.save_state() {
            Ok(s) => GString::from(&s),
            Err(_) => GString::new(),
        }
    }

    /// Restore complete F9 snapshot JSON and verify canonical digest integrity.
    #[func]
    pub fn load_state(&mut self, snapshot_json: GString) -> bool {
        if self.reentry_locked {
            return false;
        }
        self.reentry_locked = true;
        let ok = match SeedSubsystemHub::load_state(&snapshot_json.to_string()) {
            Ok(restored) => {
                self.hub = restored;
                true
            }
            Err(_) => false,
        };
        self.reentry_locked = false;
        ok
    }

    /// Return the canonical SHA-256 hex digest of the current hub state.
    #[func]
    pub fn get_state_digest(&self) -> GString {
        GString::from(&self.hub.state_digest())
    }

    /// Return the exact count of newly activated unwired Rust modules (`39`).
    #[func]
    pub fn get_activated_module_count(&self) -> i64 {
        SeedSubsystemHub::activated_module_count() as i64
    }

    /// Return JSON array listing all newly activated unwired Rust module names.
    #[func]
    pub fn get_activated_modules_json(&self) -> GString {
        let json_str = serde_json::to_string(SeedSubsystemHub::activated_modules())
            .unwrap_or_else(|_| "[]".to_string());
        GString::from(&json_str)
    }

    /// Return full cross-domain summary telemetry as a JSON string.
    #[func]
    pub fn get_summary_json(&self) -> GString {
        GString::from(&self.hub.summary_json().to_string())
    }

    /// Dispatch a maritime/caravan trade-route voyage.
    #[func]
    pub fn dispatch_caravan_voyage(&mut self, stormy: bool) -> VarDictionary {
        let tick = self.hub.tick;
        match self.hub.world_economy.dispatch_caravan_voyage(tick, stormy) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Settle a guild-chartered shop purchase and atomic port transfer.
    #[func]
    pub fn settle_shop_purchase(
        &mut self,
        buyer_id: GString,
        offer_id: GString,
        qty: i64,
    ) -> VarDictionary {
        let tick = self.hub.tick;
        match self.hub.world_economy.settle_shop_purchase(
            &buyer_id.to_string(),
            &offer_id.to_string(),
            qty.max(1) as u64,
            tick,
        ) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Execute a forge/alchemy production crafting job with real input consumption & tool wear.
    #[func]
    pub fn execute_craft_job(&mut self, actor_id: GString, recipe_id: GString) -> VarDictionary {
        let tick = self.hub.tick;
        match self.hub.world_economy.execute_craft_job(
            &actor_id.to_string(),
            &recipe_id.to_string(),
            tick,
        ) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Switch or register a Log-Horizon-style sub-profession.
    #[func]
    pub fn select_sub_profession(&mut self, sub_id: GString) -> VarDictionary {
        match self.hub.rpg_rules.select_sub_profession(&sub_id.to_string()) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Award XP to the active sub-profession.
    #[func]
    pub fn award_sub_profession_xp(&mut self, delta_xp: i64) -> VarDictionary {
        match self
            .hub
            .rpg_rules
            .award_sub_profession_xp(delta_xp.max(0) as u64)
        {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Cast a spell and trigger elemental/water/fire chemistry reactions.
    #[func]
    pub fn cast_spell_synergy(
        &mut self,
        spell_name: GString,
        target_node_id: GString,
    ) -> VarDictionary {
        match self
            .hub
            .cast_spell_synergy(&spell_name.to_string(), &target_node_id.to_string())
        {
            Ok(v) => ok_dict_from_json(v),
            Err(e) => err_dict(e),
        }
    }

    /// Equip a canonical weapon/garment item and validate outfit/cloth clearance.
    #[func]
    pub fn equip_item(&mut self, slot: GString, item_id: GString) -> VarDictionary {
        let v = self
            .hub
            .rpg_rules
            .equip_item(&slot.to_string(), &item_id.to_string());
        self.hub.revision = self.hub.revision.saturating_add(1);
        ok_dict_from_json(v)
    }

    /// Execute an authenticated 5-verb resident interaction (`talk`, `trade`, `recruit`, `fight`, `leave`).
    #[func]
    pub fn interact_resident(&mut self, npc_id: GString, verb: GString) -> VarDictionary {
        let tick = self.hub.tick;
        match self
            .hub
            .society_ai
            .interact_resident(&npc_id.to_string(), &verb.to_string(), tick)
        {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Propagate an acoustic noise event through district portals and evaluate stealth/witness alerts.
    #[func]
    pub fn emit_noise_and_check_stealth(
        &mut self,
        source_room: i64,
        pos: Vector3,
        level_db: f64,
    ) -> VarDictionary {
        let tick = self.hub.tick;
        let v = self.hub.society_ai.emit_noise_and_check_stealth(
            source_room.max(0) as u32,
            [pos.x as f64, pos.y as f64, pos.z as f64],
            level_db,
            tick,
        );
        self.hub.revision = self.hub.revision.saturating_add(1);
        ok_dict_from_json(v)
    }

    /// Attempt a naming-gated permanent species evolution transition.
    #[func]
    pub fn attempt_named_evolution(
        &mut self,
        entity_id: GString,
        to_species: GString,
        namer_id: GString,
        assigned_name: GString,
        level: i64,
        kills: i64,
    ) -> VarDictionary {
        let tick = self.hub.tick;
        match self.hub.ecology_evolution.attempt_named_evolution(
            &entity_id.to_string(),
            &to_species.to_string(),
            &namer_id.to_string(),
            &assigned_name.to_string(),
            level.max(0) as u32,
            kills.max(0) as u32,
            tick,
        ) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Execute a two-phase cross-region caravan transfer (`outbox -> inbox -> commit`).
    #[func]
    pub fn transfer_caravan_across_regions(&mut self) -> VarDictionary {
        let tick = self.hub.tick;
        match self.hub.quest_warfront.transfer_caravan_across_regions(tick) {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Commit an authoritative structural voxel edit and bump voxel edit revision.
    #[func]
    pub fn apply_structural_voxel_edit(&mut self, coord: Vector3i) -> VarDictionary {
        match self
            .hub
            .quest_warfront
            .apply_structural_voxel_edit([coord.x, coord.y, coord.z])
        {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Record an irreversible external/achievement watermark idempotently.
    #[func]
    pub fn record_irreversible_grant(&mut self, claim_key: GString, actor_id: GString) -> bool {
        let tick = self.hub.tick;
        self.hub
            .quest_warfront
            .record_irreversible_grant(&claim_key.to_string(), &actor_id.to_string(), tick)
            .unwrap_or(false)
    }

    /// Fork a sandboxed rehearsal branch from `live`.
    #[func]
    pub fn fork_rehearsal_branch(&mut self, branch_id: GString) -> VarDictionary {
        match self
            .hub
            .quest_warfront
            .fork_rehearsal_branch(&branch_id.to_string())
        {
            Ok(v) => {
                self.hub.revision = self.hub.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }
}
