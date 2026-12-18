//! Low-resolution deterministic CPU reference fluid solver (`207A`).
//!
//! Operates on the exact same boundary specification and frozen 48B header +
//! 64B record CPU/GPU binary contract as the GPU solver so headless tests,
//! no-GPU environments, RTX fallback, and GPU readback timeout cases produce
//! valid, mass-conserving, deterministic `FluxPacket`s and binary payloads.

use crate::fluid_exchange::{
    encode_exchange_buffer, DomainEndpoint, ExchangeHeader, ExchangeRecord, FluxPacket,
    HEADER_FLAG_CPU_REFERENCE, HEADER_FLAG_GATE_CLOSED, MG_PER_KG, RECORD_FLAG_CPU_REFERENCE,
    RECORD_FLAG_CUT_IN, RECORD_FLAG_CUT_OUT, RECORD_FLAG_REVERSE_FLUX,
};
use crate::fluid_tiles::TileKey;
use crate::kernel::{Reject, RejectCode};
use serde::{Deserialize, Serialize};

/// Orifice/sluice discharge coefficient for deterministic reference channel flow.
const DEFAULT_DISCHARGE_COEFF: f64 = 0.6;

/// Single boundary channel specification for the deterministic CPU reference solver.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferenceChannelSpec {
    pub boundary_id: u32,
    #[serde(default)]
    pub body_key: u64,
    pub swe_cell: (usize, usize),
    pub tile_key: TileKey,
    #[serde(default = "default_density")]
    pub density_kg_m3: f64,
    #[serde(default = "default_gravity")]
    pub gravity_m_s2: f64,
    #[serde(default = "default_dx")]
    pub cell_dx_m: f64,
    pub upstream_depth_m: f64,
    #[serde(default)]
    pub downstream_depth_m: f64,
    #[serde(default)]
    pub bed_drop_m: f64,
    #[serde(default = "default_gate_open")]
    pub gate_opening_01: f64,
    #[serde(default = "default_normal")]
    pub normal: [f64; 3],
    #[serde(default)]
    pub contact_point_m: [f64; 3],
    #[serde(default)]
    pub pivot_point_m: [f64; 3],
    pub available_mass_mg: i64,
    #[serde(default)]
    pub cut_out: bool,
}

fn default_density() -> f64 {
    1000.0
}

fn default_gravity() -> f64 {
    9.81
}

fn default_dx() -> f64 {
    1.0
}

fn default_gate_open() -> f64 {
    1.0
}

fn default_normal() -> [f64; 3] {
    [1.0, 0.0, 0.0]
}

/// Input batch for one deterministic CPU reference solver step.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferenceStepInput {
    pub epoch: u64,
    pub tick: u64,
    pub seq: u32,
    #[serde(default)]
    pub substep: u32,
    pub dt_s: f64,
    pub channels: Vec<ReferenceChannelSpec>,
}

/// Deterministic output of [`step_cpu_reference`] including frozen binary readback bytes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferenceStepOutput {
    pub header: ExchangeHeader,
    pub records: Vec<ExchangeRecord>,
    pub packets: Vec<FluxPacket>,
    pub readback_bytes: Vec<u8>,
    pub hydrostatic_pressures_pa: Vec<f64>,
    pub velocities_mps: Vec<[f64; 3]>,
    pub total_mass_mg: i64,
}

fn normalize3_f64(v: [f64; 3]) -> [f64; 3] {
    if !v[0].is_finite() || !v[1].is_finite() || !v[2].is_finite() {
        return [1.0, 0.0, 0.0];
    }
    let len_sq = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    if len_sq <= 1e-18 || !len_sq.is_finite() {
        return [1.0, 0.0, 0.0];
    }
    let inv = 1.0 / len_sq.sqrt();
    [v[0] * inv, v[1] * inv, v[2] * inv]
}

fn cross3_f64(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

/// Execute one deterministic low-resolution CPU reference fluid step on the frozen
/// boundary contract, computing hydrostatic pressure `P = rho * g * h`, velocity,
/// horizontal momentum, boundary flux mass, and linear/angular impulse.
pub fn step_cpu_reference(input: &ReferenceStepInput) -> Result<ReferenceStepOutput, Reject> {
    if !input.dt_s.is_finite() || input.dt_s <= 0.0 {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "fluid_reference.dt_s",
            input.epoch,
            false,
        ));
    }

    let n = input.channels.len();
    let mut records = Vec::with_capacity(n);
    let mut packets = Vec::with_capacity(n);
    let mut hydrostatic_pressures_pa = Vec::with_capacity(n);
    let mut velocities_mps = Vec::with_capacity(n);
    let mut total_mass_mg: i64 = 0;
    let mut any_gate_closed = false;

    for ch in &input.channels {
        if !ch.density_kg_m3.is_finite()
            || ch.density_kg_m3 <= 0.0
            || !ch.gravity_m_s2.is_finite()
            || ch.gravity_m_s2 <= 0.0
            || !ch.cell_dx_m.is_finite()
            || ch.cell_dx_m <= 0.0
            || !ch.upstream_depth_m.is_finite()
            || ch.upstream_depth_m < 0.0
            || !ch.downstream_depth_m.is_finite()
            || ch.downstream_depth_m < 0.0
            || !ch.bed_drop_m.is_finite()
            || !ch.gate_opening_01.is_finite()
            || ch.available_mass_mg < 0
        {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "fluid_reference.channel_spec",
                input.epoch,
                false,
            ));
        }

        let alpha = ch.gate_opening_01.clamp(0.0, 1.0);
        if alpha <= 0.0 {
            any_gate_closed = true;
        }

        let h_up = ch.upstream_depth_m;
        let h_down = ch.downstream_depth_m;
        let p_hydro_pa = ch.density_kg_m3 * ch.gravity_m_s2 * h_up;
        hydrostatic_pressures_pa.push(p_hydro_pa);

        let head_diff = (h_up + ch.bed_drop_m) - h_down;
        let reverse = head_diff < 0.0;
        let abs_head = head_diff.abs();
        let nrm = normalize3_f64(ch.normal);

        let dir = if reverse {
            [-nrm[0], -nrm[1], -nrm[2]]
        } else {
            nrm
        };

        let (mass_mg, vel, linear_impulse, angular_impulse, energy_j, residual_j) =
            if alpha <= 0.0 || abs_head <= 1e-12 || ch.available_mass_mg == 0 {
                (0_i64, [0.0; 3], [0.0; 3], [0.0; 3], 0.0, 0.0)
            } else {
                let speed = alpha * DEFAULT_DISCHARGE_COEFF * (2.0 * ch.gravity_m_s2 * abs_head).sqrt();
                let h_eff = if reverse { h_down } else { h_up }.max(0.0);
                let area_m2 = h_eff * ch.cell_dx_m;
                let vol_m3 = speed * area_m2 * input.dt_s;
                let raw_mass_kg = vol_m3 * ch.density_kg_m3;
                let raw_mass_mg = (raw_mass_kg * MG_PER_KG)
                    .clamp(0.0, (i64::MAX / 2) as f64)
                    .round() as i64;
                let clamped_mg = raw_mass_mg.min(ch.available_mass_mg).max(0);
                let mass_kg = (clamped_mg as f64) / MG_PER_KG;

                let v = [dir[0] * speed, dir[1] * speed, dir[2] * speed];
                let j = [mass_kg * v[0], mass_kg * v[1], mass_kg * v[2]];
                let lever = [
                    ch.contact_point_m[0] - ch.pivot_point_m[0],
                    ch.contact_point_m[1] - ch.pivot_point_m[1],
                    ch.contact_point_m[2] - ch.pivot_point_m[2],
                ];
                let ang_j = cross3_f64(lever, j);

                let horiz_ke = 0.5 * mass_kg * (v[0] * v[0] + v[2] * v[2]);
                let vert_ke = 0.5 * mass_kg * (v[1] * v[1]);
                let drop_pot_j = if ch.bed_drop_m > 0.0 && !reverse {
                    mass_kg * ch.gravity_m_s2 * ch.bed_drop_m
                } else {
                    0.0
                };
                let total_e = horiz_ke + vert_ke + drop_pot_j;
                let effective_cut_out = ch.cut_out ^ reverse;
                let res_j = if effective_cut_out {
                    vert_ke + drop_pot_j
                } else {
                    0.0
                };
                (clamped_mg, v, j, ang_j, total_e, res_j)
            };

        velocities_mps.push(vel);
        total_mass_mg = total_mass_mg.saturating_add(mass_mg);

        let effective_cut_out = ch.cut_out ^ reverse;
        let mut rec_flags = RECORD_FLAG_CPU_REFERENCE
            | if effective_cut_out {
                RECORD_FLAG_CUT_OUT
            } else {
                RECORD_FLAG_CUT_IN
            };
        if reverse {
            rec_flags |= RECORD_FLAG_REVERSE_FLUX;
        }

        let mass_kg_f32 = ((mass_mg as f64) / MG_PER_KG) as f32;
        let record = ExchangeRecord::new(
            ch.body_key,
            ch.boundary_id,
            rec_flags,
            [
                ch.contact_point_m[0] as f32,
                ch.contact_point_m[1] as f32,
                ch.contact_point_m[2] as f32,
            ],
            mass_kg_f32,
            [
                linear_impulse[0] as f32,
                linear_impulse[1] as f32,
                linear_impulse[2] as f32,
            ],
            input.dt_s as f32,
            [
                angular_impulse[0] as f32,
                angular_impulse[1] as f32,
                angular_impulse[2] as f32,
            ],
            energy_j as f32,
        );
        records.push(record);

        let (from, to) = if effective_cut_out {
            (
                DomainEndpoint::MpmTile(ch.tile_key),
                DomainEndpoint::SweCell {
                    x: ch.swe_cell.0,
                    y: ch.swe_cell.1,
                },
            )
        } else {
            (
                DomainEndpoint::SweCell {
                    x: ch.swe_cell.0,
                    y: ch.swe_cell.1,
                },
                DomainEndpoint::MpmTile(ch.tile_key),
            )
        };

        packets.push(FluxPacket {
            from,
            to,
            tick: input.tick,
            seq: input.seq,
            mass_mg,
            linear_impulse_ns: linear_impulse,
            energy_j: if effective_cut_out {
                (energy_j - residual_j).max(0.0)
            } else {
                energy_j
            },
            residual_j,
        });
    }

    let mut header_flags = HEADER_FLAG_CPU_REFERENCE;
    if any_gate_closed {
        header_flags |= HEADER_FLAG_GATE_CLOSED;
    }

    let header = ExchangeHeader::new(
        input.epoch,
        input.tick,
        input.seq,
        input.substep,
        records.len() as u32,
        header_flags,
    );
    let readback_bytes = encode_exchange_buffer(&header, &records)?;

    Ok(ReferenceStepOutput {
        header,
        records,
        packets,
        readback_bytes,
        hydrostatic_pressures_pa,
        velocities_mps,
        total_mass_mg,
    })
}

/// JSON helper for GDExtension `step_reference_json`.
/// Parses `ReferenceStepInput`, runs [`step_cpu_reference`], and returns a JSON response
/// along with the emitted packet count on success.
pub fn step_cpu_reference_json(spec_json: &str) -> (String, Option<usize>) {
    let input: ReferenceStepInput = match serde_json::from_str(spec_json) {
        Ok(v) => v,
        Err(err) => {
            let payload = serde_json::json!({
                "ok": false,
                "code": "invalid_schema",
                "error": err.to_string(),
            });
            return (
                serde_json::to_string(&payload)
                    .unwrap_or_else(|_| "{\"ok\":false,\"code\":\"invalid_schema\"}".to_string()),
                None,
            );
        }
    };

    match step_cpu_reference(&input) {
        Ok(out) => {
            let count = out.packets.len();
            let payload = serde_json::json!({
                "ok": true,
                "packetCount": count,
                "totalMassMg": out.total_mass_mg,
                "header": out.header,
                "packets": out.packets,
                "hydrostaticPressuresPa": out.hydrostatic_pressures_pa,
                "velocitiesMps": out.velocities_mps,
                "readbackBytes": out.readback_bytes,
            });
            let json = serde_json::to_string(&payload)
                .unwrap_or_else(|_| "{\"ok\":false,\"code\":\"invalid_schema\"}".to_string());
            (json, Some(count))
        }
        Err(reject) => {
            let payload = serde_json::json!({
                "ok": false,
                "code": reject.code.as_str(),
                "path": reject.path,
                "scopeRev": reject.scope_rev,
                "retryable": reject.retryable,
            });
            let json = serde_json::to_string(&payload)
                .unwrap_or_else(|_| "{\"ok\":false,\"code\":\"invalid_schema\"}".to_string());
            (json, None)
        }
    }
}
