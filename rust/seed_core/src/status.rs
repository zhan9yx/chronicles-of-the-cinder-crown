//! Universal status and buff system supporting arbitrary targets, per-source
//! serial updates/stacking/replace-stronger/independent expiry, idempotent tick
//! watermarks across snapshot restore, tag-based elemental interactions,
//! periodic tick effects, and read-only chemistry status proposals.

use crate::chemistry::{ChemistryEvent, ElementState};
use crate::entity::{EntityId, TargetRef};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum StatusError {
    #[error("unknown status definition id: '{0}'")]
    UnknownStatus(String),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum StackPolicy {
    Refresh,
    Stack,
    ReplaceStronger,
    Independent,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatMod {
    pub stat_key: String,
    pub add: f32,
    pub mul: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TickEffect {
    pub kind: String,
    pub magnitude: f32,
    pub interval_ticks: u64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VfxCue {
    pub cue_id: String,
    pub intensity: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusDefinition {
    pub id: String,
    pub stack_policy: StackPolicy,
    pub max_stacks: u32,
    pub default_duration_ticks: u64,
    pub stat_mods: Vec<StatMod>,
    pub tick_effects: Vec<TickEffect>,
    pub ambient_temp_delta_c: f32,
    pub vfx_cues: Vec<VfxCue>,
    pub tags: Vec<String>,
    pub cancels_tags: Vec<String>,
    pub blocked_by_tags: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusInstance {
    pub instance_id: u64,
    pub status_id: String,
    pub target: TargetRef,
    pub stacks: u32,
    pub potency: f32,
    pub applied_tick: u64,
    pub expires_tick: u64,
    pub source_entity: Option<EntityId>,
    #[serde(default)]
    pub source_key: Option<String>,
}

/// Pure status application proposal produced by legacy `chemistry` without
/// directly mutating `StatusStore`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusProposal {
    pub target: TargetRef,
    pub status_id: String,
    pub duration_ticks: Option<u64>,
    pub potency: f32,
    pub source_key: String,
    pub reason: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum StatusApplyOutcome {
    Applied {
        instance_id: u64,
        cancelled_status_ids: Vec<String>,
    },
    Transformed {
        instance_id: u64,
        spawned_status_id: String,
        cancelled_status_ids: Vec<String>,
    },
    Blocked {
        blocked_by: String,
    },
    IgnoredWeaker {
        existing_instance_id: u64,
    },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusTickOutput {
    pub instance_id: u64,
    pub status_id: String,
    pub target: TargetRef,
    pub kind: String,
    pub magnitude: f32,
    pub tick: u64,
    pub expired: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct StatusRegistry {
    definitions: BTreeMap<String, StatusDefinition>,
}

impl StatusRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    /// Construct a registry preloaded with core elemental and meal statuses:
    /// `wet`, `burning`, `chilled`, `frozen`, `shocked`, and `warm_meal`.
    pub fn with_builtin_rules() -> Self {
        let mut registry = Self::new();

        registry.register(StatusDefinition {
            id: "wet".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 200,
            stat_mods: vec![
                StatMod {
                    stat_key: "shock_vulnerability".to_string(),
                    add: 0.0,
                    mul: 1.5,
                },
                StatMod {
                    stat_key: "fire_resist".to_string(),
                    add: 0.0,
                    mul: 1.25,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -4.0,
            vfx_cues: vec![VfxCue {
                cue_id: "water_droplets".to_string(),
                intensity: 0.6,
            }],
            tags: vec![
                "elemental".to_string(),
                "water".to_string(),
                "wet".to_string(),
            ],
            cancels_tags: vec!["fire".to_string(), "burning".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "burning".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 160,
            stat_mods: Vec::new(),
            tick_effects: vec![TickEffect {
                kind: "damage_fire".to_string(),
                magnitude: 4.0,
                interval_ticks: 20,
            }],
            ambient_temp_delta_c: 45.0,
            vfx_cues: vec![VfxCue {
                cue_id: "flame_aura".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "elemental".to_string(),
                "fire".to_string(),
                "burning".to_string(),
            ],
            cancels_tags: vec![
                "frozen".to_string(),
                "chilled".to_string(),
                "cold".to_string(),
            ],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "chilled".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 180,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.75,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -12.0,
            vfx_cues: vec![VfxCue {
                cue_id: "frost_mist".to_string(),
                intensity: 0.5,
            }],
            tags: vec![
                "elemental".to_string(),
                "cold".to_string(),
                "chilled".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: vec!["warmth".to_string(), "fire".to_string()],
        });

        registry.register(StatusDefinition {
            id: "frozen".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 100,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.0,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -25.0,
            vfx_cues: vec![VfxCue {
                cue_id: "ice_encase".to_string(),
                intensity: 1.0,
            }],
            tags: vec![
                "elemental".to_string(),
                "cold".to_string(),
                "frozen".to_string(),
            ],
            cancels_tags: vec![
                "wet".to_string(),
                "burning".to_string(),
                "fire".to_string(),
            ],
            blocked_by_tags: vec!["warmth".to_string()],
        });

        registry.register(StatusDefinition {
            id: "shocked".to_string(),
            stack_policy: StackPolicy::ReplaceStronger,
            max_stacks: 1,
            default_duration_ticks: 60,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.65,
            }],
            tick_effects: vec![TickEffect {
                kind: "damage_shock".to_string(),
                magnitude: 5.0,
                interval_ticks: 15,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "electric_arc".to_string(),
                intensity: 0.9,
            }],
            tags: vec![
                "elemental".to_string(),
                "electric".to_string(),
                "shocked".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "warm_meal".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 600,
            stat_mods: vec![
                StatMod {
                    stat_key: "cold_resist".to_string(),
                    add: 15.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.2,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "heal_hp".to_string(),
                magnitude: 2.0,
                interval_ticks: 40,
            }],
            ambient_temp_delta_c: 10.0,
            vfx_cues: vec![VfxCue {
                cue_id: "warm_steam".to_string(),
                intensity: 0.4,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "warmth".to_string(),
                "warm_meal".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "cold".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry
    }

    pub fn register(&mut self, def: StatusDefinition) {
        self.definitions.insert(def.id.clone(), def);
    }

    pub fn get(&self, status_id: &str) -> Option<&StatusDefinition> {
        self.definitions.get(status_id)
    }

    pub fn contains(&self, status_id: &str) -> bool {
        self.definitions.contains_key(status_id)
    }

    pub fn definitions(&self) -> &BTreeMap<String, StatusDefinition> {
        &self.definitions
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct StatusStore {
    next_instance_id: u64,
    instances: Vec<StatusInstance>,
    #[serde(default)]
    last_step_tick: Option<u64>,
    #[serde(default)]
    expired_instance_ids: BTreeSet<u64>,
}

impl StatusStore {
    pub fn new() -> Self {
        Self::default()
    }

    /// Apply a status to `target`, automatically resolving `blocked_by_tags`,
    /// `cancels_tags`, and elemental reactions such as `burning` melting `frozen` into `wet`.
    /// When `source` is provided, updates/stacking/replace-stronger/expiry are serialized per source.
    #[allow(clippy::too_many_arguments)]
    pub fn apply(
        &mut self,
        registry: &StatusRegistry,
        target: TargetRef,
        status_id: &str,
        now_tick: u64,
        duration_override: Option<u64>,
        potency: f32,
        source: Option<EntityId>,
    ) -> Result<StatusApplyOutcome, StatusError> {
        let source_key = source.map(|entity| format!("entity:{}", entity.0));
        self.apply_with_source(
            registry,
            target,
            status_id,
            now_tick,
            duration_override,
            potency,
            source,
            source_key,
        )
    }

    /// Apply a status with an explicit string `source_key`, enabling deterministic per-source
    /// refresh, stacking, replace-stronger, and independent expiry across sources.
    #[allow(clippy::too_many_arguments)]
    pub fn apply_with_source(
        &mut self,
        registry: &StatusRegistry,
        target: TargetRef,
        status_id: &str,
        now_tick: u64,
        duration_override: Option<u64>,
        potency: f32,
        source: Option<EntityId>,
        source_key: Option<String>,
    ) -> Result<StatusApplyOutcome, StatusError> {
        let def = registry
            .get(status_id)
            .ok_or_else(|| StatusError::UnknownStatus(status_id.to_string()))?;

        // 1. Check whether any active status on `target` blocks this status via `blocked_by_tags`.
        if !def.blocked_by_tags.is_empty() {
            for inst in &self.instances {
                if inst.target == target && inst.expires_tick > now_tick {
                    if let Some(existing_def) = registry.get(&inst.status_id) {
                        if has_tag_overlap(&existing_def.tags, &def.blocked_by_tags) {
                            return Ok(StatusApplyOutcome::Blocked {
                                blocked_by: inst.status_id.clone(),
                            });
                        }
                    }
                }
            }
        }

        // 2. Cancel existing statuses matching `cancels_tags`.
        let mut cancelled_status_ids = Vec::new();
        let mut melted_frozen = false;

        if !def.cancels_tags.is_empty() {
            self.instances.retain(|inst| {
                if inst.target != target {
                    return true;
                }
                let should_cancel = registry
                    .get(&inst.status_id)
                    .map(|existing_def| has_tag_overlap(&existing_def.tags, &def.cancels_tags))
                    .unwrap_or(false);
                if should_cancel {
                    if inst.status_id == "frozen"
                        || registry
                            .get(&inst.status_id)
                            .map(|d| d.tags.iter().any(|t| t == "frozen"))
                            .unwrap_or(false)
                    {
                        melted_frozen = true;
                    }
                    cancelled_status_ids.push(inst.status_id.clone());
                    false
                } else {
                    true
                }
            });
        }

        let clean_potency = if potency.is_finite() {
            potency.max(0.0)
        } else {
            1.0
        };

        // 3. Elemental reaction: fire/burning melting frozen converts the target to `wet`.
        let is_fire_like = def.id == "burning"
            || def.tags.iter().any(|t| t == "fire" || t == "burning");
        if melted_frozen && is_fire_like {
            if let Some(wet_def) = registry.get("wet") {
                let wet_duration = wet_def.default_duration_ticks.max(1);
                let wet_id = self.upsert_instance(
                    wet_def,
                    target,
                    now_tick,
                    wet_duration,
                    clean_potency.max(0.5),
                    source,
                    source_key,
                );
                return Ok(StatusApplyOutcome::Transformed {
                    instance_id: wet_id,
                    spawned_status_id: wet_def.id.clone(),
                    cancelled_status_ids,
                });
            }
        }

        // 4. Insert or merge according to `StackPolicy` serialized by `(target, status_id, source_key)`.
        let duration = duration_override
            .unwrap_or(def.default_duration_ticks)
            .max(1);

        if def.stack_policy == StackPolicy::ReplaceStronger {
            if let Some(existing) = self.instances.iter_mut().find(|inst| {
                inst.target == target
                    && inst.status_id == def.id
                    && inst.source_key == source_key
            }) {
                if clean_potency < existing.potency {
                    return Ok(StatusApplyOutcome::IgnoredWeaker {
                        existing_instance_id: existing.instance_id,
                    });
                }
                existing.potency = clean_potency;
                existing.applied_tick = now_tick;
                existing.expires_tick = existing
                    .expires_tick
                    .max(now_tick.saturating_add(duration));
                existing.source_entity = source;
                existing.source_key = source_key;
                return Ok(StatusApplyOutcome::Applied {
                    instance_id: existing.instance_id,
                    cancelled_status_ids,
                });
            }
        }

        let instance_id = self.upsert_instance(
            def,
            target,
            now_tick,
            duration,
            clean_potency,
            source,
            source_key,
        );

        Ok(StatusApplyOutcome::Applied {
            instance_id,
            cancelled_status_ids,
        })
    }

    /// Apply a single chemistry/external `StatusProposal` through the authoritative store.
    pub fn apply_proposal(
        &mut self,
        registry: &StatusRegistry,
        proposal: &StatusProposal,
        now_tick: u64,
    ) -> Result<StatusApplyOutcome, StatusError> {
        self.apply_with_source(
            registry,
            proposal.target.clone(),
            &proposal.status_id,
            now_tick,
            proposal.duration_ticks,
            proposal.potency,
            None,
            Some(proposal.source_key.clone()),
        )
    }

    /// Apply a batch of status proposals serially in deterministic order.
    pub fn apply_proposals_serial(
        &mut self,
        registry: &StatusRegistry,
        proposals: &[StatusProposal],
        now_tick: u64,
    ) -> Result<Vec<StatusApplyOutcome>, StatusError> {
        let mut outcomes = Vec::with_capacity(proposals.len());
        for proposal in proposals {
            let outcome = self.apply_proposal(registry, proposal, now_tick)?;
            outcomes.push(outcome);
        }
        Ok(outcomes)
    }

    /// Remove a specific status instance matching `(target, status_id, source_key)`.
    pub fn remove_by_source(
        &mut self,
        target: &TargetRef,
        status_id: &str,
        source_key: &str,
    ) -> bool {
        let before = self.instances.len();
        self.instances.retain(|inst| {
            !(&inst.target == target
                && inst.status_id == status_id
                && inst.source_key.as_deref() == Some(source_key))
        });
        self.instances.len() != before
    }

    /// Advance status timers to `now_tick`, emit periodic tick effects, and prune expired statuses.
    ///
    /// Enforces an idempotent tick watermark (`last_step_tick`) and records expired instance IDs
    /// so re-stepping at the same or earlier tick (including immediately after snapshot restore)
    /// never emits duplicate expiries or duplicate periodic ticks.
    pub fn step(&mut self, registry: &StatusRegistry, now_tick: u64) -> Vec<StatusTickOutput> {
        if let Some(prev_tick) = self.last_step_tick {
            if now_tick <= prev_tick {
                return Vec::new();
            }
        }

        let mut outputs = Vec::new();

        for inst in &self.instances {
            if now_tick >= inst.expires_tick {
                if self.expired_instance_ids.insert(inst.instance_id) {
                    outputs.push(StatusTickOutput {
                        instance_id: inst.instance_id,
                        status_id: inst.status_id.clone(),
                        target: inst.target.clone(),
                        kind: "expired".to_string(),
                        magnitude: 0.0,
                        tick: now_tick,
                        expired: true,
                    });
                }
                continue;
            }

            if let Some(def) = registry.get(&inst.status_id) {
                for eff in &def.tick_effects {
                    if eff.interval_ticks > 0
                        && now_tick > inst.applied_tick
                        && (now_tick - inst.applied_tick) % eff.interval_ticks == 0
                    {
                        outputs.push(StatusTickOutput {
                            instance_id: inst.instance_id,
                            status_id: inst.status_id.clone(),
                            target: inst.target.clone(),
                            kind: eff.kind.clone(),
                            magnitude: eff.magnitude * (inst.stacks as f32) * inst.potency,
                            tick: now_tick,
                            expired: false,
                        });
                    }
                }
            }
        }

        self.instances.retain(|inst| now_tick < inst.expires_tick);
        self.last_step_tick = Some(now_tick);
        outputs
    }

    /// Return the highest tick processed by `step`, if any.
    pub fn last_step_tick(&self) -> Option<u64> {
        self.last_step_tick
    }

    /// Return `true` if `instance_id` has already been expired by `step`.
    pub fn is_expired_id(&self, instance_id: u64) -> bool {
        self.expired_instance_ids.contains(&instance_id)
    }

    /// Read-only view of all active status instances.
    pub fn instances(&self) -> &[StatusInstance] {
        &self.instances
    }

    /// Return all status instances currently attached to `target`.
    pub fn query_target(&self, target: &TargetRef) -> Vec<&StatusInstance> {
        self.instances
            .iter()
            .filter(|inst| &inst.target == target)
            .collect()
    }

    /// Check whether `target` currently has a status with `status_id`.
    pub fn has_status(&self, target: &TargetRef, status_id: &str) -> bool {
        self.instances
            .iter()
            .any(|inst| &inst.target == target && inst.status_id == status_id)
    }

    /// Compute the combined multiplicative modifier for `stat_key` across all statuses on `target`.
    pub fn stat_multiplier(
        &self,
        registry: &StatusRegistry,
        target: &TargetRef,
        stat_key: &str,
    ) -> f32 {
        let mut product = 1.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                for stat_mod in &def.stat_mods {
                    if stat_mod.stat_key == stat_key {
                        let stacks = inst.stacks.max(1).min(i32::MAX as u32) as i32;
                        product *= stat_mod.mul.powi(stacks);
                    }
                }
            }
        }
        product
    }

    /// Compute the combined additive modifier for `stat_key` across all statuses on `target`.
    pub fn stat_additive(
        &self,
        registry: &StatusRegistry,
        target: &TargetRef,
        stat_key: &str,
    ) -> f32 {
        let mut total = 0.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                for stat_mod in &def.stat_mods {
                    if stat_mod.stat_key == stat_key {
                        total += stat_mod.add * (inst.stacks as f32) * inst.potency;
                    }
                }
            }
        }
        total
    }

    /// Sum ambient temperature offsets contributed by active statuses on `target`.
    pub fn ambient_temp_delta_c(&self, registry: &StatusRegistry, target: &TargetRef) -> f32 {
        let mut total = 0.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                total += def.ambient_temp_delta_c * (inst.stacks as f32);
            }
        }
        total
    }

    pub fn len(&self) -> usize {
        self.instances.len()
    }

    pub fn is_empty(&self) -> bool {
        self.instances.is_empty()
    }

    #[allow(clippy::too_many_arguments)]
    fn upsert_instance(
        &mut self,
        def: &StatusDefinition,
        target: TargetRef,
        now_tick: u64,
        duration: u64,
        potency: f32,
        source: Option<EntityId>,
        source_key: Option<String>,
    ) -> u64 {
        let expires_tick = now_tick.saturating_add(duration);
        match def.stack_policy {
            StackPolicy::Refresh => {
                if let Some(existing) = self.instances.iter_mut().find(|inst| {
                    inst.target == target
                        && inst.status_id == def.id
                        && inst.source_key == source_key
                }) {
                    existing.applied_tick = now_tick;
                    existing.expires_tick = existing.expires_tick.max(expires_tick);
                    existing.potency = existing.potency.max(potency);
                    if source.is_some() {
                        existing.source_entity = source;
                    }
                    return existing.instance_id;
                }
            }
            StackPolicy::Stack => {
                if let Some(existing) = self.instances.iter_mut().find(|inst| {
                    inst.target == target
                        && inst.status_id == def.id
                        && inst.source_key == source_key
                }) {
                    let cap = def.max_stacks.max(1);
                    existing.stacks = existing.stacks.saturating_add(1).min(cap);
                    existing.applied_tick = now_tick;
                    existing.expires_tick = existing.expires_tick.max(expires_tick);
                    existing.potency = existing.potency.max(potency);
                    if source.is_some() {
                        existing.source_entity = source;
                    }
                    return existing.instance_id;
                }
            }
            StackPolicy::ReplaceStronger | StackPolicy::Independent => {}
        }

        self.next_instance_id = self.next_instance_id.saturating_add(1);
        let instance_id = self.next_instance_id;
        self.instances.push(StatusInstance {
            instance_id,
            status_id: def.id.clone(),
            target,
            stacks: 1,
            potency,
            applied_tick: now_tick,
            expires_tick,
            source_entity: source,
            source_key,
        });
        instance_id
    }
}

/// Pure proposal adapter: derives deterministic `StatusProposal` entries from a legacy
/// `ElementState` without mutating `StatusStore`.
pub fn propose_statuses_from_chemistry(
    target: TargetRef,
    element: &ElementState,
    source_key: impl Into<String>,
) -> Vec<StatusProposal> {
    let source = source_key.into();
    let mut proposals = Vec::new();
    if element.burning {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "burning".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_burning".to_string(),
        });
    }
    if element.wet01 >= 0.35 {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: element.wet01.clamp(0.35, 1.0),
            source_key: source.clone(),
            reason: "chemistry_wet".to_string(),
        });
    }
    if element.frozen {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "frozen".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_frozen".to_string(),
        });
    } else if element.temp_c <= 5.0 {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "chilled".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_cold".to_string(),
        });
    }
    if element.electrified {
        proposals.push(StatusProposal {
            target,
            status_id: "shocked".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_electrified".to_string(),
        });
    }
    proposals
}

/// Pure proposal adapter: converts a legacy `ChemistryEvent` into zero or more
/// `StatusProposal` values without directly mutating `StatusStore`.
pub fn propose_statuses_from_chemistry_event(
    target: TargetRef,
    event: &ChemistryEvent,
    source_key: impl Into<String>,
) -> Vec<StatusProposal> {
    let source = source_key.into();
    match event {
        ChemistryEvent::Ignited { .. } => vec![StatusProposal {
            target,
            status_id: "burning".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_event_ignited".to_string(),
        }],
        ChemistryEvent::ExtinguishedWithSteam {
            steam_intensity01, ..
        } => vec![StatusProposal {
            target,
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: steam_intensity01.clamp(0.35, 1.0),
            source_key: source,
            reason: "chemistry_event_extinguished".to_string(),
        }],
        ChemistryEvent::Frozen { .. } => vec![StatusProposal {
            target,
            status_id: "frozen".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_event_frozen".to_string(),
        }],
        ChemistryEvent::Thawed { .. } => vec![StatusProposal {
            target,
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: 0.6,
            source_key: source,
            reason: "chemistry_event_thawed".to_string(),
        }],
        ChemistryEvent::ElectricConducted { conductivity01, .. } => vec![StatusProposal {
            target,
            status_id: "shocked".to_string(),
            duration_ticks: None,
            potency: conductivity01.clamp(0.2, 2.0),
            source_key: source,
            reason: "chemistry_event_electric".to_string(),
        }],
    }
}

/// Synchronize active elemental statuses in `StatusStore` for `target` at `now_tick`
/// into an `ElementState` from `crate::chemistry`.
pub fn bridge_status_to_chemistry(
    store: &StatusStore,
    target: &TargetRef,
    element: &mut ElementState,
    now_tick: u64,
) {
    let mut has_wet = false;
    let mut has_burning = false;
    let mut has_frozen = false;
    let mut has_shocked = false;
    let mut has_warm_meal = false;
    let mut has_chilled = false;
    let mut max_wet_potency = 0.0_f32;
    let mut max_burn_stacks = 0_u32;

    for inst in store.query_target(target) {
        if inst.expires_tick <= now_tick {
            continue;
        }
        match inst.status_id.as_str() {
            "wet" => {
                has_wet = true;
                max_wet_potency = max_wet_potency.max(inst.potency);
            }
            "burning" => {
                has_burning = true;
                max_burn_stacks = max_burn_stacks.max(inst.stacks);
            }
            "frozen" => {
                has_frozen = true;
            }
            "chilled" => {
                has_chilled = true;
            }
            "shocked" => {
                has_shocked = true;
            }
            "warm_meal" => {
                has_warm_meal = true;
            }
            _ => {}
        }
    }

    if has_wet {
        let target_wet = (0.5 * max_wet_potency.max(0.7)).clamp(0.35, 1.0);
        element.wet01 = element.wet01.max(target_wet);
        element.burning = false;
        if !has_frozen {
            element.frozen = false;
        }
    }

    if has_burning {
        element.burning = true;
        element.frozen = false;
        element.wet01 = 0.0;
        let burn_temp = 260.0 + 40.0 * (max_burn_stacks.max(1) as f32);
        element.temp_c = element.temp_c.max(burn_temp);
    } else if has_wet || has_frozen {
        element.burning = false;
    }

    if has_frozen {
        element.frozen = true;
        element.burning = false;
        element.temp_c = element.temp_c.min(-5.0);
    } else if has_warm_meal {
        element.frozen = false;
        element.temp_c = element.temp_c.max(24.0);
    } else if has_chilled {
        element.temp_c = element.temp_c.min(5.0);
    }

    element.electrified = has_shocked;
}

fn has_tag_overlap(lhs: &[String], rhs: &[String]) -> bool {
    lhs.iter().any(|tag| rhs.iter().any(|other| tag == other))
}
