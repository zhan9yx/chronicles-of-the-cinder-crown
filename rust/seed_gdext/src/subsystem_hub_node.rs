//! GDExtension `Node` wrapper exposing `seed_core::seed_subsystem_bridge::SeedSubsystemHub`
//! to Godot 4.7 scenes with deterministic `step_subsystems`, lossless F5/F9
//! `save_state` / `load_state`, cross-domain command bridges (`world_economy`,
//! `rpg_rules`, `society_ai`, `ecology_evolution`, `quest_warfront`), and the
//! single authoritative Motion v2 + Character v2 bridge (`WP-AC21`).

use godot::prelude::*;
use seed_core::seed_subsystem_bridge::{SeedSubsystemHub, SubsystemBridgeError};
use seed_core::serde_json::{self, Value};
use std::cell::RefCell;
use std::rc::Rc;

use crate::character_motion_node::{
    bridge_err_dict, exec_abort_equipment_v2, exec_commit_equipment_v2,
    exec_get_character_appearance, exec_grant_inventory_item_v2, exec_prepare_equipment_v2,
    exec_register_character_v2, exec_register_garment_v2, exec_resolve_motion_v2,
    exec_sample_motion_v2, exec_sample_motion_v2_packed, exec_update_character_appearance,
    simple_err_dict, strings_to_packed,
};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedSubsystemHubNode {
    base: Base<Node>,
    hub: Rc<RefCell<SeedSubsystemHub>>,
    last_packed_bone_names: Vec<String>,
    last_packed_error: String,
    reentry_locked: bool,
}

impl SeedSubsystemHubNode {
    /// Share the single authoritative `SeedSubsystemHub` instance with `SeedCharacterMotionNode`.
    pub(crate) fn shared_hub(&self) -> Rc<RefCell<SeedSubsystemHub>> {
        Rc::clone(&self.hub)
    }
}

#[godot_api]
impl INode for SeedSubsystemHubNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            hub: Rc::new(RefCell::new(SeedSubsystemHub::new_from_seed(20261221))),
            last_packed_bone_names: Vec::new(),
            last_packed_error: String::new(),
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
    bridge_err_dict(&err)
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
        let ok = match self.hub.try_borrow_mut() {
            Ok(mut guard) => {
                *guard = SeedSubsystemHub::new_from_seed(seed);
                true
            }
            Err(_) => false,
        };
        self.last_packed_bone_names.clear();
        self.last_packed_error.clear();
        self.reentry_locked = false;
        ok
    }

    /// Deterministically advance all bridged domains by `dt_subticks`
    /// (`720,000,000` sub-ticks = 1.0s; `12,000,000` sub-ticks = 1 60 Hz tick).
    #[func]
    pub fn step_subsystems(&mut self, dt_subticks: i64) -> VarDictionary {
        self.step_subsystems_impl(dt_subticks, true)
    }

    /// Hot-frame deterministic step omitting per-frame full-state JSON SHA-256 hashing.
    #[func]
    pub fn step_subsystems_fast(&mut self, dt_subticks: i64) -> VarDictionary {
        self.step_subsystems_impl(dt_subticks, false)
    }

    fn step_subsystems_impl(&mut self, dt_subticks: i64, include_digest: bool) -> VarDictionary {
        if self.reentry_locked || dt_subticks < 0 {
            return simple_err_dict("invalid_step_request", "invalid_step_request");
        }
        self.reentry_locked = true;
        let report_res = match self.hub.try_borrow_mut() {
            Ok(mut guard) => {
                if include_digest {
                    Ok(guard.step_subsystems(dt_subticks as u64))
                } else {
                    Ok(guard.step_subsystems_fast(dt_subticks as u64))
                }
            }
            Err(_) => Err("hub_borrow_conflict"),
        };
        self.reentry_locked = false;

        let report = match report_res {
            Ok(r) => r,
            Err(code) => return simple_err_dict(code, "subsystem hub is busy"),
        };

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
            return simple_err_dict("negative_dt_ms", "negative_dt_ms");
        }
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let report = guard.step_ms(dt_ms as u64);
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
        let Ok(guard) = self.hub.try_borrow() else {
            return GString::new();
        };
        match guard.save_state() {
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
            Ok(restored) => match self.hub.try_borrow_mut() {
                Ok(mut guard) => {
                    *guard = restored;
                    true
                }
                Err(_) => false,
            },
            Err(_) => false,
        };
        self.reentry_locked = false;
        ok
    }

    /// Return the canonical SHA-256 hex digest of the current hub state.
    #[func]
    pub fn get_state_digest(&self) -> GString {
        let Ok(guard) = self.hub.try_borrow() else {
            return GString::new();
        };
        GString::from(&guard.state_digest())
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
        let Ok(guard) = self.hub.try_borrow() else {
            return GString::from("{}");
        };
        GString::from(&guard.summary_json().to_string())
    }

    /// Dispatch a maritime/caravan trade-route voyage.
    #[func]
    pub fn dispatch_caravan_voyage(&mut self, stormy: bool) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard.world_economy.dispatch_caravan_voyage(tick, stormy) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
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
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard.world_economy.settle_shop_purchase(
            &buyer_id.to_string(),
            &offer_id.to_string(),
            qty.max(1) as u64,
            tick,
        ) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Execute a forge/alchemy production crafting job with real input consumption & tool wear.
    #[func]
    pub fn execute_craft_job(&mut self, actor_id: GString, recipe_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard.world_economy.execute_craft_job(
            &actor_id.to_string(),
            &recipe_id.to_string(),
            tick,
        ) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Switch or register a Log-Horizon-style sub-profession.
    #[func]
    pub fn select_sub_profession(&mut self, sub_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard.rpg_rules.select_sub_profession(&sub_id.to_string()) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Award XP to the active sub-profession.
    #[func]
    pub fn award_sub_profession_xp(&mut self, delta_xp: i64) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard
            .rpg_rules
            .award_sub_profession_xp(delta_xp.max(0) as u64)
        {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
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
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard.cast_spell_synergy(&spell_name.to_string(), &target_node_id.to_string()) {
            Ok(v) => ok_dict_from_json(v),
            Err(e) => err_dict(e),
        }
    }

    /// Equip a canonical weapon/garment item routed authoritatively through the validated v2
    /// `prepare_equipment_v2 -> WearableFitterV2 -> commit_equipment_v2` pipeline for wearables.
    #[func]
    pub fn equip_item(&mut self, slot: GString, item_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard.equip_item(&slot.to_string(), &item_id.to_string()) {
            Ok(v) => ok_dict_from_json(v),
            Err(e) => err_dict(e),
        }
    }

    /// Execute an authenticated 5-verb resident interaction (`talk`, `trade`, `recruit`, `fight`, `leave`).
    #[func]
    pub fn interact_resident(&mut self, npc_id: GString, verb: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard
            .society_ai
            .interact_resident(&npc_id.to_string(), &verb.to_string(), tick)
        {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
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
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        let v = guard.society_ai.emit_noise_and_check_stealth(
            source_room.max(0) as u32,
            [pos.x as f64, pos.y as f64, pos.z as f64],
            level_db,
            tick,
        );
        guard.revision = guard.revision.saturating_add(1);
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
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard.ecology_evolution.attempt_named_evolution(
            &entity_id.to_string(),
            &to_species.to_string(),
            &namer_id.to_string(),
            &assigned_name.to_string(),
            level.max(0) as u32,
            kills.max(0) as u32,
            tick,
        ) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Execute a two-phase cross-region caravan transfer (`outbox -> inbox -> commit`).
    #[func]
    pub fn transfer_caravan_across_regions(&mut self) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        let tick = guard.tick;
        match guard.quest_warfront.transfer_caravan_across_regions(tick) {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Commit an authoritative structural voxel edit and bump voxel edit revision.
    #[func]
    pub fn apply_structural_voxel_edit(&mut self, coord: Vector3i) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard
            .quest_warfront
            .apply_structural_voxel_edit([coord.x, coord.y, coord.z])
        {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    /// Record an irreversible external/achievement watermark idempotently.
    #[func]
    pub fn record_irreversible_grant(&mut self, claim_key: GString, actor_id: GString) -> bool {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return false;
        };
        let tick = guard.tick;
        guard
            .quest_warfront
            .record_irreversible_grant(&claim_key.to_string(), &actor_id.to_string(), tick)
            .unwrap_or(false)
    }

    /// Fork a sandboxed rehearsal branch from `live`.
    #[func]
    pub fn fork_rehearsal_branch(&mut self, branch_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        match guard
            .quest_warfront
            .fork_rehearsal_branch(&branch_id.to_string())
        {
            Ok(v) => {
                guard.revision = guard.revision.saturating_add(1);
                ok_dict_from_json(v)
            }
            Err(e) => err_dict(e),
        }
    }

    // =========================================================================
    // WP-AC21 Motion v2 + Character v2 Single Authoritative Bridge API
    // =========================================================================

    /// 1. Resolve and capability-check a Motion v2 request.
    #[func]
    pub fn resolve_motion_v2(&self, request: VarDictionary) -> VarDictionary {
        let Ok(guard) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_resolve_motion_v2(&guard, &request)
    }

    /// 2. Sample a complete deterministic Motion v2 pose frame with diagnostics + packed array.
    #[func]
    pub fn sample_motion_v2(&self, request: VarDictionary) -> VarDictionary {
        let Ok(guard) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_sample_motion_v2(&guard, &request)
    }

    /// 2b. High-frequency bulk bone pose transfer returning `PackedFloat32Array`
    /// (`[px, py, pz, qx, qy, qz, qw]` per bone in canonical order).
    #[func]
    pub fn sample_motion_v2_packed(&mut self, request: VarDictionary) -> PackedFloat32Array {
        let Ok(guard) = self.hub.try_borrow() else {
            self.last_packed_bone_names.clear();
            self.last_packed_error = "hub_borrow_conflict: subsystem hub is busy".to_string();
            return PackedFloat32Array::new();
        };
        exec_sample_motion_v2_packed(
            &guard,
            &request,
            &mut self.last_packed_bone_names,
            &mut self.last_packed_error,
        )
    }

    /// Canonical bone name order for the last `sample_motion_v2_packed` call.
    #[func]
    pub fn get_last_packed_bone_names(&self) -> PackedStringArray {
        strings_to_packed(&self.last_packed_bone_names)
    }

    /// Diagnostic error string from the last failed `sample_motion_v2_packed` call.
    #[func]
    pub fn get_last_packed_error(&self) -> GString {
        GString::from(self.last_packed_error.as_str())
    }

    /// 3. Phase 1 (2PC Equipment): validate ownership, slots, protected zones, and `WearableFitterV2`.
    #[func]
    pub fn prepare_equipment_v2(
        &mut self,
        cmd_id: GString,
        actor_id: GString,
        expected_revision: i64,
        op: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_prepare_equipment_v2(
            &mut guard,
            &cmd_id.to_string(),
            &actor_id.to_string(),
            expected_revision,
            &op,
        )
    }

    /// 4. Phase 2 (2PC Equipment Commit): atomically transfer item(s) and commit revision.
    #[func]
    pub fn commit_equipment_v2(&mut self, tx_id: GString, actor_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_commit_equipment_v2(&mut guard, &tx_id.to_string(), &actor_id.to_string())
    }

    /// 5. Phase 2 (2PC Equipment Abort): release pending lock with zero state mutation.
    #[func]
    pub fn abort_equipment_v2(&mut self, tx_id: GString, actor_id: GString) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_abort_equipment_v2(&mut guard, &tx_id.to_string(), &actor_id.to_string())
    }

    /// 6. Query committed character appearance recipe, loadout, digest, and public state.
    #[func]
    pub fn get_character_appearance(&self, actor_id: GString) -> VarDictionary {
        let Ok(guard) = self.hub.try_borrow() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_get_character_appearance(&guard, &actor_id.to_string())
    }

    /// 7. Atomic `AppearanceEditTx` backed by `CharacterIdentityStore` with idempotency.
    #[func]
    pub fn update_character_appearance(
        &mut self,
        cmd_id: GString,
        actor_id: GString,
        edit: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_update_character_appearance(
            &mut guard,
            &cmd_id.to_string(),
            &actor_id.to_string(),
            &edit,
        )
    }

    /// Register a validated character record into the shared `CharacterIdentityStore`.
    #[func]
    pub fn register_character_v2(&mut self, recipe: VarDictionary) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_character_v2(&mut guard, &recipe)
    }

    /// Grant an actor-bound inventory item into `actor_id`'s bag.
    #[func]
    pub fn grant_inventory_item_v2(
        &mut self,
        actor_id: GString,
        item: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_grant_inventory_item_v2(&mut guard, &actor_id.to_string(), &item)
    }

    /// Query quantity of an unequipped item instance in `actor_id`'s bag.
    #[func]
    pub fn get_inventory_item_quantity_v2(
        &self,
        actor_id: GString,
        item_instance_id: GString,
    ) -> i64 {
        let Ok(guard) = self.hub.try_borrow() else {
            return -1;
        };
        guard.get_inventory_item_quantity_v2(&actor_id.to_string(), &item_instance_id.to_string())
            as i64
    }

    /// Register a fail-closed validated `GarmentDescriptorV2` into the garment catalog.
    #[func]
    pub fn register_garment_v2(&mut self, descriptor: VarDictionary) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_garment_v2(&mut guard, &descriptor, false)
    }

    /// Audit-only helper injecting an unvalidated descriptor to verify transaction-time rejection.
    #[func]
    pub fn register_garment_unchecked_for_audit_v2(
        &mut self,
        descriptor: VarDictionary,
    ) -> VarDictionary {
        let Ok(mut guard) = self.hub.try_borrow_mut() else {
            return simple_err_dict("hub_borrow_conflict", "subsystem hub is busy");
        };
        exec_register_garment_v2(&mut guard, &descriptor, true)
    }
}
