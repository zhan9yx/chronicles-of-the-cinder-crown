//! Deterministic 7-day campaign replay, tick/system/entity hashing, worker-count
//! equivalence, and first-divergence localization (Blueprint §3.4 319B).
//!
//! Hard invariants:
//! - Pure deterministic integer state and canonical JSON SHA-256 digests across platforms.
//! - Identical `TickHashes` and `final_digest` under 1 worker and N workers.
//! - Distinguishes `LegacyJsOracle` segments from `NativeNew` segments on every tick.
//! - Missing required `ExternalSample` fails closed (`MissingExternalSample`), never fabricated.
//! - Missing cross-region event fails closed (`MissingCrossRegionEvent`) and pinpoints
//!   first divergence to `(tick, system, entity_id)`.

use crate::rule_pack::{canonical_json, sha256_hex};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use thiserror::Error;

/// Canonical schema version for 319B campaign replay fixtures and run reports.
pub const CAMPAIGN_REPLAY_SCHEMA_VERSION: &str = "seed_campaign_replay_v1";

/// Segment origin tag separating legacy JS oracle parity segments from native-only segments.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SegmentKind {
    LegacyJsOracle,
    NativeNew,
}

impl SegmentKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::LegacyJsOracle => "legacy_js_oracle",
            Self::NativeNew => "native_new",
        }
    }
}

/// Deterministic integer-only state for one campaign entity.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampaignEntityState {
    pub entity_id: String,
    pub system: String,
    pub region_id: String,
    pub value_a: i64,
    pub value_b: i64,
    pub tag: String,
    pub present: bool,
}

/// Initial checkpoint from which a 7-day campaign replay begins.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampaignCheckpoint {
    pub seed: u64,
    pub start_tick: u64,
    pub day_length_ticks: u64,
    pub total_days: u32,
    #[serde(default)]
    pub expected_cross_region_events: Option<u64>,
    pub entities: BTreeMap<String, CampaignEntityState>,
}

/// Single accepted simulation input recorded during a campaign run.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AcceptedInput {
    pub seq: u64,
    pub tick: u64,
    pub day: u32,
    pub segment: SegmentKind,
    pub system: String,
    pub entity_id: String,
    pub op: String,
    pub delta_a: i64,
    pub delta_b: i64,
    #[serde(default)]
    pub new_tag: Option<String>,
    #[serde(default)]
    pub requires_external_sample: Option<String>,
}

/// Recorded external input sample (e.g. weather wind, hydro inflow, external shock).
/// Never fabricated if missing.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExternalSample {
    pub sample_id: String,
    pub tick: u64,
    pub kind: String,
    pub value_i64: i64,
}

/// Per-entity digest recorded at a tick for exact first-divergence pinpointing.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EntityDigest {
    pub entity_id: String,
    pub system: String,
    pub state_hash: String,
}

/// Per-tick hash record separating system digests and entity digests.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TickHashEntry {
    pub tick: u64,
    pub day: u32,
    pub segment: SegmentKind,
    pub tick_digest: String,
    pub system_hashes: BTreeMap<String, String>,
    pub entity_hashes: BTreeMap<String, EntityDigest>,
}

/// Full deterministic output returned by [`replay`] and [`replay_with_workers`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TickHashes {
    pub schema_version: String,
    pub worker_count: u32,
    pub total_days: u32,
    pub cross_region_event_count: u64,
    pub legacy_js_oracle_ticks: u64,
    pub native_new_ticks: u64,
    pub ticks: Vec<TickHashEntry>,
    pub final_digest: String,
}

/// Exact localization of the first divergence between two campaign runs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FirstDivergence {
    pub tick: u64,
    pub day: u32,
    pub segment: SegmentKind,
    pub system: String,
    pub entity_id: String,
    pub expected_hash: String,
    pub actual_hash: String,
    pub reason: String,
}

/// Comparison report returned by [`compare_tick_hashes`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RunComparison {
    pub matched: bool,
    pub compared_ticks: usize,
    pub legacy_js_oracle_matched: bool,
    pub native_new_matched: bool,
    pub first_divergence: Option<FirstDivergence>,
}

/// Errors returned by campaign replay validation and execution.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum CampaignReplayError {
    #[error("worker_count must be at least 1, got {worker_count}")]
    InvalidWorkerCount { worker_count: u32 },
    #[error("day_length_ticks must be positive")]
    InvalidDayLength,
    #[error("non-monotonic input sequence at seq {seq} (expected > {prev_seq})")]
    NonMonotonicSequence { seq: u64, prev_seq: u64 },
    #[error("non-monotonic tick at seq {seq}: tick {tick} < previous tick {prev_tick}")]
    NonMonotonicTick { seq: u64, tick: u64, prev_tick: u64 },
    #[error("missing required external sample '{sample_id}' at tick {tick}; fabrication is forbidden")]
    MissingExternalSample { tick: u64, sample_id: String },
    #[error("external sample '{sample_id}' tick mismatch: expected {expected_tick}, got {actual_tick}")]
    ExternalSampleTickMismatch {
        sample_id: String,
        expected_tick: u64,
        actual_tick: u64,
    },
    #[error("unknown entity '{entity_id}' referenced at tick {tick} in system '{system}'")]
    UnknownEntity {
        tick: u64,
        system: String,
        entity_id: String,
    },
    #[error("cross-region event count mismatch: expected {expected}, actual {actual}")]
    MissingCrossRegionEvent { expected: u64, actual: u64 },
    #[error("serialization failure while hashing campaign state: {0}")]
    Serialization(String),
}

/// Blueprint §3.4 319B canonical entry point:
/// `replay(checkpoint, acceptedInputs, externalSamples) -> TickHashes`.
pub fn replay(
    checkpoint: &CampaignCheckpoint,
    accepted_inputs: &[AcceptedInput],
    external_samples: &[ExternalSample],
) -> Result<TickHashes, CampaignReplayError> {
    replay_with_workers(checkpoint, accepted_inputs, external_samples, 1)
}

/// Executes deterministic campaign replay with `worker_count` logical worker lanes.
///
/// Parallel lanes compute entity hashes per bucket and reduce in strict `BTreeMap`
/// key order so `worker_count = 1` and `worker_count = N` always yield bit-identical
/// `TickHashes` and `final_digest`.
pub fn replay_with_workers(
    checkpoint: &CampaignCheckpoint,
    accepted_inputs: &[AcceptedInput],
    external_samples: &[ExternalSample],
    worker_count: u32,
) -> Result<TickHashes, CampaignReplayError> {
    if worker_count == 0 {
        return Err(CampaignReplayError::InvalidWorkerCount { worker_count });
    }
    if checkpoint.day_length_ticks == 0 {
        return Err(CampaignReplayError::InvalidDayLength);
    }

    let mut sample_index: BTreeMap<&str, &ExternalSample> = BTreeMap::new();
    for sample in external_samples {
        sample_index.insert(sample.sample_id.as_str(), sample);
    }

    let mut entities: BTreeMap<String, CampaignEntityState> = checkpoint.entities.clone();

    // Validate monotonic sequence and tick ordering up front.
    let mut prev_seq: u64 = 0;
    let mut prev_tick: u64 = checkpoint.start_tick;
    let mut by_tick: BTreeMap<u64, Vec<&AcceptedInput>> = BTreeMap::new();
    let mut cross_region_event_count: u64 = 0;

    for input in accepted_inputs {
        if input.seq <= prev_seq {
            return Err(CampaignReplayError::NonMonotonicSequence {
                seq: input.seq,
                prev_seq,
            });
        }
        if input.tick < prev_tick {
            return Err(CampaignReplayError::NonMonotonicTick {
                seq: input.seq,
                tick: input.tick,
                prev_tick,
            });
        }
        prev_seq = input.seq;
        prev_tick = input.tick;
        if input.system == "cross_region" {
            cross_region_event_count = cross_region_event_count.saturating_add(1);
        }
        by_tick.entry(input.tick).or_default().push(input);
    }

    if let Some(expected_cr) = checkpoint.expected_cross_region_events {
        if cross_region_event_count != expected_cr {
            return Err(CampaignReplayError::MissingCrossRegionEvent {
                expected: expected_cr,
                actual: cross_region_event_count,
            });
        }
    }

    let mut ticks: Vec<TickHashEntry> = Vec::with_capacity(by_tick.len());
    let mut legacy_js_oracle_ticks: u64 = 0;
    let mut native_new_ticks: u64 = 0;

    for (tick, tick_inputs) in by_tick {
        let mut tick_day: u32 = ((tick.saturating_sub(checkpoint.start_tick))
            / checkpoint.day_length_ticks) as u32
            + 1;
        let mut tick_segment = SegmentKind::LegacyJsOracle;

        for input in tick_inputs {
            tick_day = input.day;
            if input.segment == SegmentKind::NativeNew {
                tick_segment = SegmentKind::NativeNew;
            }

            let sample_bonus: i64 = if let Some(ref sample_id) = input.requires_external_sample {
                match sample_index.get(sample_id.as_str()) {
                    Some(sample) => {
                        if sample.tick != input.tick {
                            return Err(CampaignReplayError::ExternalSampleTickMismatch {
                                sample_id: sample_id.clone(),
                                expected_tick: input.tick,
                                actual_tick: sample.tick,
                            });
                        }
                        sample.value_i64
                    }
                    None => {
                        return Err(CampaignReplayError::MissingExternalSample {
                            tick: input.tick,
                            sample_id: sample_id.clone(),
                        });
                    }
                }
            } else {
                0
            };

            let entity = entities.get_mut(&input.entity_id).ok_or_else(|| {
                CampaignReplayError::UnknownEntity {
                    tick: input.tick,
                    system: input.system.clone(),
                    entity_id: input.entity_id.clone(),
                }
            })?;

            apply_input_to_entity(entity, input, sample_bonus);
        }

        if tick_segment == SegmentKind::LegacyJsOracle {
            legacy_js_oracle_ticks = legacy_js_oracle_ticks.saturating_add(1);
        } else {
            native_new_ticks = native_new_ticks.saturating_add(1);
        }

        let entry = compute_tick_hash_entry(tick, tick_day, tick_segment, &entities, worker_count)?;
        ticks.push(entry);
    }

    let final_digest = compute_final_digest(checkpoint.seed, &ticks, &entities)?;

    Ok(TickHashes {
        schema_version: CAMPAIGN_REPLAY_SCHEMA_VERSION.to_string(),
        worker_count,
        total_days: checkpoint.total_days,
        cross_region_event_count,
        legacy_js_oracle_ticks,
        native_new_ticks,
        ticks,
        final_digest,
    })
}

fn apply_input_to_entity(
    entity: &mut CampaignEntityState,
    input: &AcceptedInput,
    sample_bonus: i64,
) {
    entity.value_a = entity
        .value_a
        .wrapping_add(input.delta_a)
        .wrapping_add(sample_bonus);
    entity.value_b = entity.value_b.wrapping_add(input.delta_b);
    if let Some(ref tag) = input.new_tag {
        entity.tag = tag.clone();
    }
    if input.op == "leave_region" {
        entity.present = false;
    } else if input.op == "reenter_region" {
        entity.present = true;
    }
}

fn compute_tick_hash_entry(
    tick: u64,
    day: u32,
    segment: SegmentKind,
    entities: &BTreeMap<String, CampaignEntityState>,
    worker_count: u32,
) -> Result<TickHashEntry, CampaignReplayError> {
    let lanes = worker_count.max(1) as usize;
    let mut lane_buckets: Vec<Vec<&CampaignEntityState>> = vec![Vec::new(); lanes];
    for (idx, entity) in entities.values().enumerate() {
        lane_buckets[idx % lanes].push(entity);
    }

    // Reduce worker-lane digests in deterministic BTreeMap key order.
    let mut entity_hashes: BTreeMap<String, EntityDigest> = BTreeMap::new();
    let mut system_grouped: BTreeMap<String, BTreeMap<String, String>> = BTreeMap::new();

    for bucket in lane_buckets {
        for entity in bucket {
            let val = serde_json::to_value(entity)
                .map_err(|e| CampaignReplayError::Serialization(e.to_string()))?;
            let state_hash = sha256_hex(canonical_json(&val).as_bytes());
            entity_hashes.insert(
                entity.entity_id.clone(),
                EntityDigest {
                    entity_id: entity.entity_id.clone(),
                    system: entity.system.clone(),
                    state_hash: state_hash.clone(),
                },
            );
            system_grouped
                .entry(entity.system.clone())
                .or_default()
                .insert(entity.entity_id.clone(), state_hash);
        }
    }

    let mut system_hashes: BTreeMap<String, String> = BTreeMap::new();
    for (system, map) in system_grouped {
        let mut obj = Map::new();
        for (eid, hash) in map {
            obj.insert(eid, Value::String(hash));
        }
        let canon = canonical_json(&Value::Object(obj));
        system_hashes.insert(system, sha256_hex(canon.as_bytes()));
    }

    let mut tick_obj = Map::new();
    tick_obj.insert("day".to_string(), Value::from(day));
    tick_obj.insert(
        "segment".to_string(),
        Value::String(segment.as_str().to_string()),
    );
    let mut sys_obj = Map::new();
    for (k, v) in &system_hashes {
        sys_obj.insert(k.clone(), Value::String(v.clone()));
    }
    tick_obj.insert("system_hashes".to_string(), Value::Object(sys_obj));
    tick_obj.insert("tick".to_string(), Value::from(tick));

    let tick_digest = sha256_hex(canonical_json(&Value::Object(tick_obj)).as_bytes());

    Ok(TickHashEntry {
        tick,
        day,
        segment,
        tick_digest,
        system_hashes,
        entity_hashes,
    })
}

fn compute_final_digest(
    seed: u64,
    ticks: &[TickHashEntry],
    entities: &BTreeMap<String, CampaignEntityState>,
) -> Result<String, CampaignReplayError> {
    let tick_list: Vec<Value> = ticks
        .iter()
        .map(|t| {
            let mut m = Map::new();
            m.insert("day".to_string(), Value::from(t.day));
            m.insert(
                "segment".to_string(),
                Value::String(t.segment.as_str().to_string()),
            );
            m.insert("tick".to_string(), Value::from(t.tick));
            m.insert(
                "tick_digest".to_string(),
                Value::String(t.tick_digest.clone()),
            );
            Value::Object(m)
        })
        .collect();

    let entities_val = serde_json::to_value(entities)
        .map_err(|e| CampaignReplayError::Serialization(e.to_string()))?;

    let mut root = Map::new();
    root.insert("entities".to_string(), entities_val);
    root.insert("seed".to_string(), Value::from(seed));
    root.insert("ticks".to_string(), Value::Array(tick_list));
    Ok(sha256_hex(canonical_json(&Value::Object(root)).as_bytes()))
}

/// Compares two `TickHashes` runs and localizes the very first divergence down to
/// `(tick, day, segment, system, entity_id)`.
pub fn compare_tick_hashes(expected: &TickHashes, actual: &TickHashes) -> RunComparison {
    let mut legacy_matched = true;
    let mut native_matched = true;
    let mut first_div: Option<FirstDivergence> = None;

    let min_len = expected.ticks.len().min(actual.ticks.len());
    for i in 0..min_len {
        let exp = &expected.ticks[i];
        let act = &actual.ticks[i];

        let tick_eq = exp.tick == act.tick
            && exp.segment == act.segment
            && exp.tick_digest == act.tick_digest;

        if !tick_eq {
            if exp.segment == SegmentKind::LegacyJsOracle {
                legacy_matched = false;
            } else {
                native_matched = false;
            }
            if first_div.is_none() {
                first_div = Some(localize_tick_divergence(exp, act));
            }
        }
    }

    if expected.ticks.len() != actual.ticks.len() && first_div.is_none() {
        let missing_entry = if expected.ticks.len() > actual.ticks.len() {
            &expected.ticks[min_len]
        } else {
            &actual.ticks[min_len]
        };
        if missing_entry.segment == SegmentKind::LegacyJsOracle {
            legacy_matched = false;
        } else {
            native_matched = false;
        }
        let first_sys = missing_entry
            .system_hashes
            .keys()
            .next()
            .cloned()
            .unwrap_or_else(|| "timeline".to_string());
        let first_ent = missing_entry
            .entity_hashes
            .keys()
            .next()
            .cloned()
            .unwrap_or_else(|| "timeline".to_string());
        first_div = Some(FirstDivergence {
            tick: missing_entry.tick,
            day: missing_entry.day,
            segment: missing_entry.segment,
            system: first_sys,
            entity_id: first_ent,
            expected_hash: expected.final_digest.clone(),
            actual_hash: actual.final_digest.clone(),
            reason: format!(
                "tick count mismatch: expected {}, actual {}",
                expected.ticks.len(),
                actual.ticks.len()
            ),
        });
    }

    if first_div.is_none() && expected.cross_region_event_count != actual.cross_region_event_count {
        native_matched = false;
        first_div = Some(FirstDivergence {
            tick: expected.ticks.last().map(|t| t.tick).unwrap_or(0),
            day: expected.ticks.last().map(|t| t.day).unwrap_or(1),
            segment: SegmentKind::NativeNew,
            system: "cross_region".to_string(),
            entity_id: "cross_region_bus".to_string(),
            expected_hash: expected.cross_region_event_count.to_string(),
            actual_hash: actual.cross_region_event_count.to_string(),
            reason: format!(
                "cross_region_event_count mismatch: expected {}, actual {}",
                expected.cross_region_event_count, actual.cross_region_event_count
            ),
        });
    }

    let matched = first_div.is_none() && expected.final_digest == actual.final_digest;

    RunComparison {
        matched,
        compared_ticks: min_len,
        legacy_js_oracle_matched: legacy_matched,
        native_new_matched: native_matched,
        first_divergence: first_div,
    }
}

fn localize_tick_divergence(exp: &TickHashEntry, act: &TickHashEntry) -> FirstDivergence {
    // 1. Check entity-level hashes in deterministic BTreeMap order.
    for (eid, exp_ent) in &exp.entity_hashes {
        match act.entity_hashes.get(eid) {
            Some(act_ent) if act_ent.state_hash != exp_ent.state_hash => {
                return FirstDivergence {
                    tick: exp.tick,
                    day: exp.day,
                    segment: exp.segment,
                    system: exp_ent.system.clone(),
                    entity_id: eid.clone(),
                    expected_hash: exp_ent.state_hash.clone(),
                    actual_hash: act_ent.state_hash.clone(),
                    reason: format!(
                        "entity state hash diverged at tick {} in system '{}'",
                        exp.tick, exp_ent.system
                    ),
                };
            }
            None => {
                return FirstDivergence {
                    tick: exp.tick,
                    day: exp.day,
                    segment: exp.segment,
                    system: exp_ent.system.clone(),
                    entity_id: eid.clone(),
                    expected_hash: exp_ent.state_hash.clone(),
                    actual_hash: "<missing>".to_string(),
                    reason: format!("entity '{}' missing at tick {}", eid, exp.tick),
                };
            }
            _ => {}
        }
    }

    // 2. Check system-level hashes.
    for (sys, exp_hash) in &exp.system_hashes {
        let act_hash = act
            .system_hashes
            .get(sys)
            .cloned()
            .unwrap_or_else(|| "<missing>".to_string());
        if act_hash != *exp_hash {
            return FirstDivergence {
                tick: exp.tick,
                day: exp.day,
                segment: exp.segment,
                system: sys.clone(),
                entity_id: format!("system:{}", sys),
                expected_hash: exp_hash.clone(),
                actual_hash: act_hash,
                reason: format!("system '{}' hash diverged at tick {}", sys, exp.tick),
            };
        }
    }

    // 3. Tick header / segment mismatch.
    FirstDivergence {
        tick: exp.tick,
        day: exp.day,
        segment: exp.segment,
        system: "timeline".to_string(),
        entity_id: "tick_header".to_string(),
        expected_hash: exp.tick_digest.clone(),
        actual_hash: act.tick_digest.clone(),
        reason: format!(
            "tick header or segment mismatch (expected tick={}, segment={}, actual tick={}, segment={})",
            exp.tick,
            exp.segment.as_str(),
            act.tick,
            act.segment.as_str()
        ),
    }
}
