//! Godot `Node` wrapper exposing `ExchangeCoordinator`, deterministic CPU
//! reference stepping, and frozen 48B+N*64B GPU readback ingestion (`207A`).

use godot::prelude::*;
use seed_core::fluid_exchange::{
    availability_to_json, ingest_gpu_readback_bytes, ingest_result_to_json, ExchangeCoordinator,
    FluidChemistryWorld, FluidTransaction, FluidTransactionError, SimAvailability,
};
use seed_core::fluid_reference::step_cpu_reference_json;
use seed_core::kernel::{Reject, RejectCode};
use seed_core::serde_json::{self, json, Value};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedFluidExchangeNode {
    base: Base<Node>,
    coord: ExchangeCoordinator,
    world: FluidChemistryWorld,
}

#[godot_api]
impl INode for SeedFluidExchangeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            coord: ExchangeCoordinator::new(0),
            world: FluidChemistryWorld::default(),
        }
    }
}

#[godot_api]
impl SeedFluidExchangeNode {
    /// Execute one deterministic CPU reference fluid step from a JSON `ReferenceStepInput`.
    /// Returns a JSON object containing `ok`, `packetCount`, `totalMassMg`, `header`,
    /// `packets`, and frozen `readbackBytes`.
    #[func]
    pub fn step_reference_json(&mut self, spec_json: GString) -> GString {
        let (json, packet_count) = step_cpu_reference_json(&spec_json.to_string());
        if let Some(count) = packet_count {
            self.coord.set_availability(
                0,
                SimAvailability::CpuReferenceFallback {
                    reason: "step_reference_json".to_string(),
                },
            );
            self.coord.set_last_packet_count(count);
        }
        GString::from(&json)
    }

    /// Decode, validate, and ingest a frozen 48B header + N*64B record GPU readback buffer.
    /// Rejects malformed layouts, stale epochs, tick mismatches, and duplicate `(epoch, tick, seq)`.
    #[func]
    pub fn ingest_gpu_readback_bytes(
        &mut self,
        bytes: PackedByteArray,
        expected_epoch: i64,
        expected_tick: i64,
    ) -> GString {
        if expected_epoch < 0 || expected_tick < 0 {
            let err = Reject::new(
                RejectCode::InvalidSchema,
                "fluid_exchange.negative_expected_epoch_or_tick",
                self.coord.current_epoch(),
                false,
            );
            return GString::from(&ingest_result_to_json(Err(err)));
        }

        let res = ingest_gpu_readback_bytes(
            &mut self.coord,
            bytes.as_slice(),
            expected_epoch as u64,
            expected_tick as u64,
        );
        GString::from(&ingest_result_to_json(res))
    }

    /// Return the current `SimAvailability` state encoded as JSON.
    #[func]
    pub fn get_availability_status(&self) -> GString {
        GString::from(&availability_to_json(self.coord.availability()))
    }

    /// Return the packet count from the most recent successful reference step or readback ingestion.
    #[func]
    pub fn get_last_packet_count(&self) -> i32 {
        self.coord.last_packet_count().min(i32::MAX as usize) as i32
    }

    /// Reset the coordinator epoch fence, deduplication keys, and counters.
    #[func]
    pub fn reset_coordinator(&mut self) {
        self.coord.reset();
    }
    /// Apply one authoritative gameplay transaction. Invalid requests leave the
    /// simulation, event cursor and cause fence unchanged.
    #[func]
    pub fn transact_fluid_json(&mut self, request: GString) -> GString {
        let result = (|| {
            let tx: FluidTransaction = serde_json::from_str(&request.to_string())?;
            let cause = tx.causal_id;
            let events = self.world.transact(tx)?;
            Ok(json!({ "causalId": cause, "events": events }))
        })();
        json_response(result)
    }

    #[func]
    pub fn get_water_budget_json(&self) -> GString {
        json_response(Ok(json!(self.world.budget().summary())))
    }

    #[func]
    pub fn get_fluid_site_json(&self, id: GString) -> GString {
        let id = id.to_string();
        json_response(
            self.world
                .site_sample(&id)
                .map(|site| json!(site))
                .ok_or(FluidTransactionError::Unknown(id)),
        )
    }

    #[func]
    pub fn get_hydro_rotor_json(&self, id: GString) -> GString {
        let id = id.to_string();
        json_response(
            self.world
                .rotor_state(&id)
                .map(|(delivery, total)| {
                    json!({
                        "delivery": delivery, "deliveredWorkJ": total
                    })
                })
                .ok_or(FluidTransactionError::Unknown(id)),
        )
    }

    #[func]
    pub fn get_channel_flow_json(&self, id: GString) -> GString {
        let id = id.to_string();
        json_response(
            self.world
                .channel_flow(&id)
                .map(|flow| json!(flow))
                .ok_or(FluidTransactionError::Unknown(id)),
        )
    }

    #[func]
    pub fn get_fluid_surface_json(&self, cell_id: i64) -> GString {
        json_response(
            u64::try_from(cell_id)
                .ok()
                .and_then(|id| self.world.surface_state(id))
                .map(|surface| json!(surface))
                .ok_or_else(|| FluidTransactionError::Unknown(cell_id.to_string())),
        )
    }

    #[func]
    pub fn query_flood_corridor_json(
        &self,
        points: PackedVector3Array,
        half_width_m: f64,
        threshold_m: f64,
    ) -> GString {
        let points: Vec<_> = points
            .as_slice()
            .iter()
            .map(|p| [f64::from(p.x), f64::from(p.y), f64::from(p.z)])
            .collect();
        json_response(
            self.world
                .flood_corridor(&points, half_width_m, threshold_m)
                .map(|state| json!(state)),
        )
    }

    #[func]
    pub fn query_floating_impulse_json(&self, site: GString, request: GString) -> GString {
        let site = site.to_string();
        let result = (|| {
            let (shape, transform, velocity, dt_s) = serde_json::from_str(&request.to_string())?;
            self.world
                .body_impulse(&site, &shape, &transform, &velocity, dt_s)
                .map(|impulse| json!(impulse))
                .ok_or(FluidTransactionError::Unknown(site))
        })();
        json_response(result)
    }

    /// Coherent renderer read with the event suffix after the last applied cursor.
    #[func]
    pub fn get_fluid_frame_json(&self, after_cursor: i64) -> GString {
        let Ok(cursor) = u64::try_from(after_cursor) else {
            return json_response(Err(FluidTransactionError::Invalid("negative event cursor")));
        };
        let events = self.world.events_after(cursor);
        let count = self.world.events_after(0).len();
        if cursor > count as u64 {
            return json_response(Err(FluidTransactionError::Invalid(
                "event cursor is ahead of snapshot",
            )));
        }
        json_response(Ok(json!({
            "causalId": self.world.last_causal_id(),
            "cursor": count,
            "sites": self.world.site_samples().collect::<Vec<_>>(),
            "events": events
        })))
    }

    /// The snapshot is returned as a string so Godot never rounds Rust's integer ledger fields.
    #[func]
    pub fn export_fluid_snapshot_json(&self) -> GString {
        json_response(self.world.snapshot_json().map(|snapshot| json!(snapshot)))
    }

    #[func]
    pub fn restore_fluid_snapshot_json(&mut self, snapshot: GString) -> GString {
        let result = FluidChemistryWorld::restore_json(&snapshot.to_string()).map(|restored| {
            self.world = restored;
            json!(self.world.last_causal_id())
        });
        json_response(result)
    }
}

fn json_response(result: Result<Value, FluidTransactionError>) -> GString {
    let response = match result {
        Ok(value) => json!({ "ok": true, "value": value }),
        Err(err) => json!({ "ok": false, "error": err.to_string() }),
    };
    GString::from(&response.to_string())
}
