//! Godot `Node3D` wrapper exposing `FluidLedger`, `WaterBudgetLedger`, `HydroRotor`,
//! and `HydroGate` synchronization APIs for GDScript `fluid_mpm_controller.gd`.

use godot::prelude::*;
use seed_core::fluid_container::{FluidContainer, FluidKind, FluidLedger, FluidSink, FluidSource};
use seed_core::hydro::{HydroGate, HydroRotor, Vec3};
use seed_core::water_budget::{LiquidKind, WaterBudgetLedger, WaterStore};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node3D)]
pub struct SeedFluidLedgerNode {
    base: Base<Node3D>,
    ledger: FluidLedger,
    water_budget: WaterBudgetLedger,
    rotors: BTreeMap<String, HydroRotor>,
    gates: BTreeMap<String, HydroGate>,
}

#[godot_api]
impl INode3D for SeedFluidLedgerNode {
    fn init(base: Base<Node3D>) -> Self {
        Self {
            base,
            ledger: FluidLedger::new(),
            water_budget: WaterBudgetLedger::new(),
            rotors: BTreeMap::new(),
            gates: BTreeMap::new(),
        }
    }
}

#[godot_api]
impl SeedFluidLedgerNode {
    /// Register a fluid container with capacity and initial water volume (liters).
    #[func]
    pub fn register_container(
        &mut self,
        id: GString,
        capacity_liters: f64,
        initial_liters: f64,
    ) -> bool {
        let mut container = FluidContainer::new(id.to_string(), capacity_liters);
        container.volume_liters = initial_liters;
        match self.ledger.register_container(container) {
            Ok(()) => true,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::register_container failed: {}", err);
                false
            }
        }
    }

    /// Register a continuous water source feeding `target_container_id`.
    #[func]
    pub fn register_source(
        &mut self,
        id: GString,
        target_container_id: GString,
        flow_rate_lps: f64,
    ) -> bool {
        if !flow_rate_lps.is_finite() || flow_rate_lps < 0.0 {
            return false;
        }
        self.ledger.register_source(FluidSource {
            id: id.to_string(),
            target_container_id: target_container_id.to_string(),
            fluid_kind: FluidKind::Water,
            flow_rate_lps,
            enabled: true,
        });
        true
    }

    /// Register a drain sink removing water from `source_container_id`.
    #[func]
    pub fn register_sink(
        &mut self,
        id: GString,
        source_container_id: GString,
        max_drain_rate_lps: f64,
    ) -> bool {
        if !max_drain_rate_lps.is_finite() || max_drain_rate_lps < 0.0 {
            return false;
        }
        self.ledger.register_sink(FluidSink {
            id: id.to_string(),
            source_container_id: source_container_id.to_string(),
            max_drain_rate_lps,
            enabled: true,
        });
        true
    }

    /// Fill a container with water. Returns accepted liters, or `-1.0` on error.
    #[func]
    pub fn fill_water(&mut self, container_id: GString, liters: f64) -> f64 {
        match self.ledger.fill(&container_id.to_string(), liters, FluidKind::Water) {
            Ok(outcome) => outcome.accepted_liters,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::fill_water failed: {}", err);
                -1.0
            }
        }
    }

    /// Scoop water from `from_id` into `to_id` (e.g., dipping a bucket into a well).
    /// Returns transferred liters, or `-1.0` on error.
    #[func]
    pub fn scoop_water(&mut self, from_id: GString, to_id: GString, liters: f64) -> f64 {
        match self
            .ledger
            .scoop(&from_id.to_string(), &to_id.to_string(), liters)
        {
            Ok(outcome) => outcome.accepted_by_target_liters,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::scoop_water failed: {}", err);
                -1.0
            }
        }
    }

    /// Pour water from `from_id` into `to_id`, accounting any spill as overflow.
    /// Returns liters accepted by target, or `-1.0` on error.
    #[func]
    pub fn pour_water(&mut self, from_id: GString, to_id: GString, liters: f64) -> f64 {
        match self
            .ledger
            .pour(&from_id.to_string(), &to_id.to_string(), liters)
        {
            Ok(outcome) => outcome.accepted_by_target_liters,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::pour_water failed: {}", err);
                -1.0
            }
        }
    }

    /// Drain water from a container. Returns drained liters, or `-1.0` on error.
    #[func]
    pub fn drain_water(&mut self, container_id: GString, liters: f64) -> f64 {
        match self.ledger.drain(&container_id.to_string(), liters) {
            Ok(drained) => drained,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::drain_water failed: {}", err);
                -1.0
            }
        }
    }

    /// Advance all active sources, sinks, and overflow checks by `dt_seconds`.
    /// Returns the current mass conservation error in liters, or `-1.0` on error.
    #[func]
    pub fn step_ledger(&mut self, dt_seconds: f64) -> f64 {
        match self.ledger.step_sources_and_overflow(dt_seconds) {
            Ok(_) => self.ledger.mass_conservation_error(),
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::step_ledger failed: {}", err);
                -1.0
            }
        }
    }

    #[func]
    pub fn get_container_volume(&self, container_id: GString) -> f64 {
        self.ledger
            .get_container(&container_id.to_string())
            .map_or(-1.0, |c| c.volume_liters)
    }

    #[func]
    pub fn get_overflow_liters(&self) -> f64 {
        self.ledger.overflow_liters()
    }

    #[func]
    pub fn get_mass_conservation_error(&self) -> f64 {
        self.ledger.mass_conservation_error()
    }

    /// Register an integer-milligram `WaterStore` in the M2 `WaterBudgetLedger`.
    #[func]
    pub fn register_water_store_mg(
        &mut self,
        id: GString,
        kind: GString,
        cap_mg: i64,
        initial_mg: i64,
    ) -> bool {
        let Some(liquid_kind) = LiquidKind::from_str_loose(&kind.to_string()) else {
            godot_error!(
                "SeedFluidLedgerNode::register_water_store_mg unknown liquid kind: {}",
                kind
            );
            return false;
        };
        let store = WaterStore::new(id.to_string(), liquid_kind, cap_mg)
            .with_initial_mass_mg(initial_mg);
        match self.water_budget.register_store(store) {
            Ok(()) => true,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::register_water_store_mg failed: {}", err);
                false
            }
        }
    }

    /// Reserve `amount_mg` along `edge_id` from `from_id` to `to_id` at `tick`.
    /// Returns the positive `ticket_id` on success, or `-1` on rejection (e.g. incompatible liquid).
    #[func]
    pub fn reserve_transfer_mg(
        &mut self,
        edge_id: GString,
        from_id: GString,
        to_id: GString,
        amount_mg: i64,
        tick: i64,
    ) -> i64 {
        if tick < 0 {
            return -1;
        }
        match self.water_budget.reserve(
            edge_id.to_string(),
            &from_id.to_string(),
            &to_id.to_string(),
            amount_mg,
            tick as u64,
        ) {
            Ok(ticket) => ticket.ticket_id as i64,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::reserve_transfer_mg rejected: {}", err);
                -1
            }
        }
    }

    /// Settle a reserved ticket into its destination and optional neighbor `spill_dest`
    /// (pass empty string `""` for explicit sink). Duplicate settlements succeed with zero delta.
    #[func]
    pub fn settle_transfer_mg(
        &mut self,
        ticket_id: i64,
        accepted_mg: i64,
        spill_mg: i64,
        spill_dest: GString,
    ) -> bool {
        if ticket_id <= 0 {
            return false;
        }
        let dest_str = spill_dest.to_string();
        let dest_opt = if dest_str.trim().is_empty() {
            None
        } else {
            Some(dest_str.as_str())
        };
        match self
            .water_budget
            .settle(ticket_id as u64, accepted_mg, spill_mg, dest_opt)
        {
            Ok(_) => true,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::settle_transfer_mg failed: {}", err);
                false
            }
        }
    }

    /// Cancel an unsettled ticket and release its reserved mass back to source.
    #[func]
    pub fn cancel_transfer_mg(&mut self, ticket_id: i64) -> bool {
        if ticket_id <= 0 {
            return false;
        }
        match self.water_budget.cancel_ticket(ticket_id as u64) {
            Ok(_) => true,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::cancel_transfer_mg failed: {}", err);
                false
            }
        }
    }

    /// Resize a registered `WaterStore` capacity, spilling excess to `overflow_dest` or explicit sink.
    /// Returns spilled milligrams, or `-1` on error.
    #[func]
    pub fn resize_water_store_mg(
        &mut self,
        id: GString,
        new_cap_mg: i64,
        overflow_dest: GString,
    ) -> i64 {
        let dest_str = overflow_dest.to_string();
        let dest_opt = if dest_str.trim().is_empty() {
            None
        } else {
            Some(dest_str.as_str())
        };
        match self
            .water_budget
            .resize_store_capacity(&id.to_string(), new_cap_mg, dest_opt)
        {
            Ok(receipt) => receipt.spilled_total_mg,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::resize_water_store_mg failed: {}", err);
                -1
            }
        }
    }

    /// Freeze up to `amount_mg` of liquid into ice inside `id`. Returns frozen mg, or `-1` on error.
    #[func]
    pub fn freeze_water_store_mg(&mut self, id: GString, amount_mg: i64) -> i64 {
        match self.water_budget.freeze(&id.to_string(), amount_mg) {
            Ok(frozen) => frozen,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::freeze_water_store_mg failed: {}", err);
                -1
            }
        }
    }

    /// Thaw up to `amount_mg` of ice back into liquid inside `id`. Returns thawed mg, or `-1` on error.
    #[func]
    pub fn thaw_water_store_mg(&mut self, id: GString, amount_mg: i64) -> i64 {
        match self.water_budget.thaw(&id.to_string(), amount_mg) {
            Ok(thawed) => thawed,
            Err(err) => {
                godot_error!("SeedFluidLedgerNode::thaw_water_store_mg failed: {}", err);
                -1
            }
        }
    }

    /// Query current liquid mass in milligrams for `id`, or `-1` if not found.
    #[func]
    pub fn get_water_store_mass_mg(&self, id: GString) -> i64 {
        self.water_budget
            .get_store(&id.to_string())
            .map_or(-1, |s| s.mass_mg)
    }

    /// Query current ice mass in milligrams for `id`, or `-1` if not found.
    #[func]
    pub fn get_water_store_ice_mg(&self, id: GString) -> i64 {
        self.water_budget
            .get_store(&id.to_string())
            .map_or(-1, |s| s.ice_mg)
    }

    /// Return the exact integer-milligram conservation error (`0` when strictly conserved).
    #[func]
    pub fn get_conservation_error_mg(&self) -> i64 {
        self.water_budget.conservation_error_mg()
    }

    /// Return a JSON summary of the integer-milligram `WaterBudgetLedger`.
    #[func]
    pub fn get_budget_summary_json(&self) -> GString {
        GString::from(&self.water_budget.summary_json())
    }

    /// Register an undershot waterwheel rotor.
    #[func]
    pub fn register_hydro_rotor(
        &mut self,
        id: GString,
        radius_m: f32,
        blade_area_m2: f32,
        moment_of_inertia: f32,
        gear_damping: f32,
    ) -> bool {
        let key = id.to_string();
        if key.is_empty() {
            return false;
        }
        let rotor = HydroRotor::new_undershot(
            key.clone(),
            radius_m,
            blade_area_m2,
            moment_of_inertia,
            gear_damping,
        );
        self.rotors.insert(key, rotor);
        true
    }

    /// Register a sluice gate controlling flow into a channel or rotor.
    #[func]
    pub fn register_hydro_gate(
        &mut self,
        id: GString,
        max_flow_rate_lps: f32,
        opening01: f32,
    ) -> bool {
        let key = id.to_string();
        if key.is_empty() {
            return false;
        }
        self.gates
            .insert(key.clone(), HydroGate::new(key, max_flow_rate_lps, opening01));
        true
    }

    #[func]
    pub fn set_gate_opening(&mut self, id: GString, opening01: f32) -> bool {
        if let Some(gate) = self.gates.get_mut(&id.to_string()) {
            gate.set_opening(opening01);
            true
        } else {
            false
        }
    }

    /// Step a registered waterwheel rotor using a flow velocity vector (m/s).
    /// Returns the updated angular velocity in rad/s.
    #[func]
    pub fn step_hydro_rotor(
        &mut self,
        rotor_id: GString,
        flow_velocity: Vector3,
        dt_seconds: f32,
    ) -> f32 {
        let key = rotor_id.to_string();
        if let Some(rotor) = self.rotors.get_mut(&key) {
            let out = rotor.step_from_flow(
                Vec3::new(flow_velocity.x, flow_velocity.y, flow_velocity.z),
                dt_seconds,
            );
            out.angular_velocity_rad_s
        } else {
            0.0
        }
    }

    /// Step a registered waterwheel rotor modulated by a registered `HydroGate`.
    /// Returns the updated angular velocity in rad/s.
    #[func]
    pub fn step_hydro_rotor_with_gate(
        &mut self,
        rotor_id: GString,
        gate_id: GString,
        max_flow_velocity: Vector3,
        dt_seconds: f32,
    ) -> f32 {
        let flow = match self.gates.get(&gate_id.to_string()) {
            Some(gate) => gate.effective_flow_velocity(Vec3::new(
                max_flow_velocity.x,
                max_flow_velocity.y,
                max_flow_velocity.z,
            )),
            None => Vec3::ZERO,
        };
        if let Some(rotor) = self.rotors.get_mut(&rotor_id.to_string()) {
            rotor.step_from_flow(flow, dt_seconds).angular_velocity_rad_s
        } else {
            0.0
        }
    }

    #[func]
    pub fn get_rotor_angle_rad(&self, rotor_id: GString) -> f32 {
        self.rotors
            .get(&rotor_id.to_string())
            .map_or(0.0, |r| r.accumulated_angle_rad)
    }

    #[func]
    pub fn get_rotor_power_watts(&self, rotor_id: GString) -> f32 {
        self.rotors
            .get(&rotor_id.to_string())
            .map_or(0.0, |r| r.last_power_watts)
    }

    #[func]
    pub fn get_rotor_signed_work_j(&self, rotor_id: GString) -> f64 {
        self.rotors
            .get(&rotor_id.to_string())
            .map_or(0.0, |r| r.signed_work_j())
    }
}
