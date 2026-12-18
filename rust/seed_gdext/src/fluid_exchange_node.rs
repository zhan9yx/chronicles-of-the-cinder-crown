//! Godot `Node` wrapper exposing `ExchangeCoordinator`, deterministic CPU
//! reference stepping, and frozen 48B+N*64B GPU readback ingestion (`207A`).

use godot::prelude::*;
use seed_core::fluid_exchange::{
    availability_to_json, ingest_gpu_readback_bytes, ingest_result_to_json, ExchangeCoordinator,
    SimAvailability,
};
use seed_core::fluid_reference::step_cpu_reference_json;
use seed_core::kernel::{Reject, RejectCode};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedFluidExchangeNode {
    base: Base<Node>,
    coord: ExchangeCoordinator,
}

#[godot_api]
impl INode for SeedFluidExchangeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            coord: ExchangeCoordinator::new(0),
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
}
