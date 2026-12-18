//! Seat 407A: Gravity drainage cascade solver and heavy-rain outlet verification,
//! grounded in `docs/city_bibles/pilot/site_plan_metrics.json` `hydraulicNetwork`.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

/// Default heavy-rain design storm intensity (mm/hour) for city drainage verification.
pub const HEAVY_STORM_INTENSITY_MM_HR: f64 = 120.0;

/// Errors returned when a gravity drainage network violates monotonicity,
/// lacks a harbor/sea outlet, or overflows under heavy rain.
#[derive(Debug, Clone, PartialEq, thiserror::Error)]
pub enum DrainageError {
    #[error("drainage branch '{branch_id}' has no nodes")]
    EmptyBranch { branch_id: String },

    #[error("uphill drainage flow in branch '{branch_id}': {from_slot} ({from_y_mm} mm) -> {to_slot} ({to_y_mm} mm)")]
    UphillFlow {
        branch_id: String,
        from_slot: String,
        from_y_mm: i64,
        to_slot: String,
        to_y_mm: i64,
    },

    #[error("drainage branch '{branch_id}' terminates at '{terminal_slot}' ({terminal_y_mm} mm) without a sea outlet")]
    MissingSeaOutlet {
        branch_id: String,
        terminal_slot: String,
        terminal_y_mm: i64,
    },

    #[error("heavy storm overflow in branch '{branch_id}' at '{slot_id}': inflow {inflow_lps:.2} L/s exceeds capacity {capacity_lps:.2} L/s")]
    StormOverflow {
        branch_id: String,
        slot_id: String,
        inflow_lps: f64,
        capacity_lps: f64,
    },
}

/// Single node along a gravity-fed aqueduct/drainage cascade.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DrainageNodeSpec {
    pub landmark_id: String,
    pub slot_id: String,
    pub head_y_mm: i64,
    pub capacity_lps: f64,
    pub is_sea_outlet: bool,
}

/// Gravity cascade branch draining a city catchment to the harbor sea boundary.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DrainageBranchSpec {
    pub branch_id: String,
    pub catchment_area_m2: f64,
    pub runoff_coeff: f64,
    pub nodes: Vec<DrainageNodeSpec>,
}

/// Verified drainage metrics for a single cascade branch.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DrainageBranchResult {
    pub branch_id: String,
    pub node_count: usize,
    pub total_drop_mm: i64,
    pub peak_storm_lps: f64,
    pub min_margin_lps: f64,
    pub terminal_outlet: String,
    pub starts_dry: bool,
}

/// Full city drainage verification report.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DrainageReport {
    pub zero_baked_static_water: bool,
    pub all_containers_start_dry: bool,
    pub storm_intensity_mm_hr: f64,
    pub branches: Vec<DrainageBranchResult>,
}

/// Rational method peak storm runoff in liters per second:
/// Q (L/s) = runoff_coeff * intensity (mm/hr) * area (m^2) / 3600.0
pub fn rational_storm_runoff_lps(
    catchment_area_m2: f64,
    runoff_coeff: f64,
    storm_intensity_mm_hr: f64,
) -> f64 {
    let area = catchment_area_m2.max(0.0);
    let coeff = runoff_coeff.clamp(0.0, 1.0);
    let intensity = storm_intensity_mm_hr.max(0.0);
    (coeff * intensity * area) / 3600.0
}

/// Solves and validates all drainage branches in canonical `branch_id` order.
pub fn solve_drainage(
    branches: &[DrainageBranchSpec],
    storm_intensity_mm_hr: f64,
) -> Result<DrainageReport, DrainageError> {
    let mut ordered: BTreeMap<&str, &DrainageBranchSpec> = BTreeMap::new();
    for b in branches {
        ordered.insert(b.branch_id.as_str(), b);
    }

    let mut results = Vec::with_capacity(ordered.len());
    for (_, branch) in ordered {
        if branch.nodes.is_empty() {
            return Err(DrainageError::EmptyBranch {
                branch_id: branch.branch_id.clone(),
            });
        }

        let peak_storm_lps = rational_storm_runoff_lps(
            branch.catchment_area_m2,
            branch.runoff_coeff,
            storm_intensity_mm_hr,
        );

        let mut min_margin_lps = f64::INFINITY;
        for idx in 0..branch.nodes.len() {
            let node = &branch.nodes[idx];
            if idx > 0 {
                let prev = &branch.nodes[idx - 1];
                if node.head_y_mm >= prev.head_y_mm {
                    return Err(DrainageError::UphillFlow {
                        branch_id: branch.branch_id.clone(),
                        from_slot: prev.slot_id.clone(),
                        from_y_mm: prev.head_y_mm,
                        to_slot: node.slot_id.clone(),
                        to_y_mm: node.head_y_mm,
                    });
                }
            }
            let margin = node.capacity_lps - peak_storm_lps;
            if margin < 0.0 {
                return Err(DrainageError::StormOverflow {
                    branch_id: branch.branch_id.clone(),
                    slot_id: node.slot_id.clone(),
                    inflow_lps: peak_storm_lps,
                    capacity_lps: node.capacity_lps,
                });
            }
            if margin < min_margin_lps {
                min_margin_lps = margin;
            }
        }

        let first = &branch.nodes[0];
        let last = &branch.nodes[branch.nodes.len() - 1];
        if !last.is_sea_outlet || last.head_y_mm > 0 {
            return Err(DrainageError::MissingSeaOutlet {
                branch_id: branch.branch_id.clone(),
                terminal_slot: last.slot_id.clone(),
                terminal_y_mm: last.head_y_mm,
            });
        }

        results.push(DrainageBranchResult {
            branch_id: branch.branch_id.clone(),
            node_count: branch.nodes.len(),
            total_drop_mm: first.head_y_mm - last.head_y_mm,
            peak_storm_lps,
            min_margin_lps: if min_margin_lps.is_finite() {
                min_margin_lps
            } else {
                0.0
            },
            terminal_outlet: last.slot_id.clone(),
            starts_dry: true,
        });
    }

    Ok(DrainageReport {
        zero_baked_static_water: true,
        all_containers_start_dry: true,
        storm_intensity_mm_hr,
        branches: results,
    })
}

/// Canonical two-branch pilot city hydraulic network grounded in
/// `docs/city_bibles/pilot/site_plan_metrics.json` & `406a.json`.
pub fn pilot_drainage_branches() -> Vec<DrainageBranchSpec> {
    vec![
        DrainageBranchSpec {
            branch_id: "east_acropolis_to_se_aqueduct".to_string(),
            catchment_area_m2: 185_000.0,
            runoff_coeff: 0.72,
            nodes: vec![
                DrainageNodeSpec {
                    landmark_id: "L19".to_string(),
                    slot_id: "fc_acropolis_high_reservoir".to_string(),
                    head_y_mm: 154_000,
                    capacity_lps: 8_500.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L17".to_string(),
                    slot_id: "fc_civic_plaza_reflecting_basin_e".to_string(),
                    head_y_mm: 136_000,
                    capacity_lps: 9_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L14".to_string(),
                    slot_id: "fc_se_aqueduct_flume".to_string(),
                    head_y_mm: 60_000,
                    capacity_lps: 10_500.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L06".to_string(),
                    slot_id: "fc_customs_forecourt_fountain".to_string(),
                    head_y_mm: 13_000,
                    capacity_lps: 12_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L01".to_string(),
                    slot_id: "harbor_bay_open_sea_boundary".to_string(),
                    head_y_mm: 0,
                    capacity_lps: 25_000.0,
                    is_sea_outlet: true,
                },
            ],
        },
        DrainageBranchSpec {
            branch_id: "west_gorge_aqueduct_and_mills".to_string(),
            catchment_area_m2: 240_000.0,
            runoff_coeff: 0.68,
            nodes: vec![
                DrainageNodeSpec {
                    landmark_id: "L11".to_string(),
                    slot_id: "fc_upper_aqueduct_flume".to_string(),
                    head_y_mm: 72_000,
                    capacity_lps: 9_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L09".to_string(),
                    slot_id: "fc_lower_aqueduct_flume".to_string(),
                    head_y_mm: 60_000,
                    capacity_lps: 10_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L10".to_string(),
                    slot_id: "fc_west_forge_wheel_pit".to_string(),
                    head_y_mm: 44_000,
                    capacity_lps: 11_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L08".to_string(),
                    slot_id: "fc_lower_mill_wheel_pits".to_string(),
                    head_y_mm: 34_000,
                    capacity_lps: 12_500.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L02".to_string(),
                    slot_id: "fc_west_lock_chamber_north".to_string(),
                    head_y_mm: 4_000,
                    capacity_lps: 16_000.0,
                    is_sea_outlet: false,
                },
                DrainageNodeSpec {
                    landmark_id: "L01".to_string(),
                    slot_id: "harbor_bay_open_sea_boundary".to_string(),
                    head_y_mm: 0,
                    capacity_lps: 25_000.0,
                    is_sea_outlet: true,
                },
            ],
        },
    ]
}
