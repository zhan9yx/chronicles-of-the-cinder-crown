//! Godot `Node` wrapper validating and staging frozen `session_tx::EditSet`
//! payloads for atomic terrain/collision swaps (`211B`).

use godot::prelude::*;
use seed_core::kernel::Scope;
use seed_core::serde_json::{self, json};
use seed_core::session_tx::EditSet;
use seed_core::voxel_edits::{
    VoxelEditBaseline, VoxelEditCommand, VoxelEditJournal, VoxelJournalError,
};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum TokenState {
    Staged,
    Committed,
    Cancelled,
    RejectedStale,
}

impl TokenState {
    fn as_str(self) -> &'static str {
        match self {
            Self::Staged => "staged",
            Self::Committed => "committed",
            Self::Cancelled => "cancelled",
            Self::RejectedStale => "rejected_stale",
        }
    }
}

#[derive(Debug, Clone)]
struct StagedToken {
    token_id: i64,
    scope_id: String,
    region_key: String,
    epoch: u64,
    base_rev: u64,
    rev: u64,
    water_revision: u64,
    brick_count: usize,
    collider_change_count: usize,
    portal_change_count: usize,
    staged_seq: u64,
    state: TokenState,
}

fn canonical_scope_id(scope: &Scope) -> String {
    format!(
        "{}:{}:{}:{}:{}",
        scope.world.trim(),
        scope.domain,
        scope.floor,
        scope.region.trim(),
        scope.epoch
    )
}

fn canonical_region_key(scope: &Scope) -> String {
    format!(
        "{}:{}:{}:{}",
        scope.world.trim(),
        scope.domain,
        scope.floor,
        scope.region.trim()
    )
}

fn encode_json(value: serde_json::Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(text) => GString::from(&text),
        Err(_) => GString::from("{\"ok\":false,\"code\":\"encode_error\",\"state\":\"rejected\"}"),
    }
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedTerrainEditsNode {
    base: Base<Node>,
    next_token_id: i64,
    next_seq: u64,
    active_revisions: BTreeMap<String, u64>,
    active_water_revisions: BTreeMap<String, u64>,
    highest_epoch_by_region: BTreeMap<String, u64>,
    cancelled_scope_seq: BTreeMap<String, u64>,
    tokens: BTreeMap<i64, StagedToken>,
    journal: Option<VoxelEditJournal>,
}

#[godot_api]
impl INode for SeedTerrainEditsNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            next_token_id: 1,
            next_seq: 1,
            active_revisions: BTreeMap::new(),
            active_water_revisions: BTreeMap::new(),
            highest_epoch_by_region: BTreeMap::new(),
            cancelled_scope_seq: BTreeMap::new(),
            tokens: BTreeMap::new(),
            journal: None,
        }
    }
}

#[godot_api]
impl SeedTerrainEditsNode {
    /// Validate a frozen `session_tx::EditSet` JSON payload, enforce monotonic
    /// `base_rev -> rev` and scope/epoch consistency, and return a `SwapToken` JSON.
    #[func]
    pub fn stage_edit_set_json(&mut self, edit_set_json: GString) -> GString {
        let raw = edit_set_json.to_string();
        let edit_set: EditSet = match serde_json::from_str(&raw) {
            Ok(parsed) => parsed,
            Err(err) => {
                return encode_json(json!({
                    "ok": false,
                    "code": "invalid_schema",
                    "reason": format!("edit_set_parse_error: {err}"),
                    "token_id": 0,
                    "scope_id": "",
                    "base_rev": 0,
                    "rev": 0,
                    "water_revision": 0,
                    "brick_count": 0,
                    "state": "rejected"
                }));
            }
        };

        if let Err(reject) = edit_set.validate() {
            return encode_json(json!({
                "ok": false,
                "code": reject.code.as_str(),
                "reason": reject.path,
                "token_id": 0,
                "scope_id": canonical_scope_id(&edit_set.scope),
                "base_rev": edit_set.base_rev,
                "rev": edit_set.rev,
                "water_revision": edit_set.water_revision,
                "brick_count": edit_set.bricks.len(),
                "state": "rejected"
            }));
        }

        let scope_id = canonical_scope_id(&edit_set.scope);
        let region_key = canonical_region_key(&edit_set.scope);

        if let Some(&highest_epoch) = self.highest_epoch_by_region.get(&region_key) {
            if edit_set.scope.epoch < highest_epoch {
                return encode_json(json!({
                    "ok": false,
                    "code": "stale_epoch",
                    "reason": "edit_set.scope.epoch_behind_active",
                    "token_id": 0,
                    "scope_id": scope_id,
                    "base_rev": edit_set.base_rev,
                    "rev": edit_set.rev,
                    "water_revision": edit_set.water_revision,
                    "brick_count": edit_set.bricks.len(),
                    "state": "rejected"
                }));
            }
        }

        let active_rev = self.active_revisions.get(&scope_id).copied().unwrap_or(0);
        if edit_set.base_rev < active_rev || edit_set.rev <= active_rev {
            return encode_json(json!({
                "ok": false,
                "code": "stale_revision",
                "reason": "edit_set.non_monotonic_revision",
                "token_id": 0,
                "scope_id": scope_id,
                "active_rev": active_rev,
                "base_rev": edit_set.base_rev,
                "rev": edit_set.rev,
                "water_revision": edit_set.water_revision,
                "brick_count": edit_set.bricks.len(),
                "state": "rejected"
            }));
        }

        let token_id = self.next_token_id;
        self.next_token_id = self.next_token_id.saturating_add(1);
        let staged_seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);

        let token = StagedToken {
            token_id,
            scope_id: scope_id.clone(),
            region_key,
            epoch: edit_set.scope.epoch,
            base_rev: edit_set.base_rev,
            rev: edit_set.rev,
            water_revision: edit_set.water_revision,
            brick_count: edit_set.bricks.len(),
            collider_change_count: edit_set.collider_changes.len(),
            portal_change_count: edit_set.portal_changes.len(),
            staged_seq,
            state: TokenState::Staged,
        };

        self.tokens.insert(token_id, token);

        encode_json(json!({
            "ok": true,
            "token_id": token_id,
            "scope_id": scope_id,
            "base_rev": edit_set.base_rev,
            "rev": edit_set.rev,
            "water_revision": edit_set.water_revision,
            "brick_count": edit_set.bricks.len(),
            "collider_change_count": edit_set.collider_changes.len(),
            "portal_change_count": edit_set.portal_changes.len(),
            "state": TokenState::Staged.as_str()
        }))
    }

    /// Commit a previously staged token atomically. Rejects out-of-order stale
    /// revisions and cross-domain cancelled tokens without mutating active state.
    #[func]
    pub fn commit_token(&mut self, token_id: i64) -> GString {
        let Some(existing) = self.tokens.get(&token_id).cloned() else {
            return encode_json(json!({
                "ok": false,
                "code": "not_found",
                "token_id": token_id,
                "state": "unknown"
            }));
        };

        if existing.state != TokenState::Staged {
            let code = match existing.state {
                TokenState::Committed => "already_committed",
                TokenState::Cancelled => "cancelled",
                TokenState::RejectedStale => "stale_revision",
                TokenState::Staged => "invalid_state",
            };
            return encode_json(json!({
                "ok": false,
                "code": code,
                "token_id": existing.token_id,
                "scope_id": existing.scope_id,
                "base_rev": existing.base_rev,
                "rev": existing.rev,
                "water_revision": existing.water_revision,
                "brick_count": existing.brick_count,
                "state": existing.state.as_str()
            }));
        }

        if let Some(&cancel_seq) = self.cancelled_scope_seq.get(&existing.scope_id) {
            if existing.staged_seq <= cancel_seq {
                if let Some(slot) = self.tokens.get_mut(&token_id) {
                    slot.state = TokenState::Cancelled;
                }
                return encode_json(json!({
                    "ok": false,
                    "code": "cancelled",
                    "token_id": existing.token_id,
                    "scope_id": existing.scope_id,
                    "base_rev": existing.base_rev,
                    "rev": existing.rev,
                    "water_revision": existing.water_revision,
                    "brick_count": existing.brick_count,
                    "state": TokenState::Cancelled.as_str()
                }));
            }
        }

        if let Some(&highest_epoch) = self.highest_epoch_by_region.get(&existing.region_key) {
            if existing.epoch < highest_epoch {
                if let Some(slot) = self.tokens.get_mut(&token_id) {
                    slot.state = TokenState::RejectedStale;
                }
                return encode_json(json!({
                    "ok": false,
                    "code": "stale_epoch",
                    "token_id": existing.token_id,
                    "scope_id": existing.scope_id,
                    "base_rev": existing.base_rev,
                    "rev": existing.rev,
                    "water_revision": existing.water_revision,
                    "brick_count": existing.brick_count,
                    "state": TokenState::RejectedStale.as_str()
                }));
            }
        }

        let active_rev = self
            .active_revisions
            .get(&existing.scope_id)
            .copied()
            .unwrap_or(0);
        if existing.rev <= active_rev {
            if let Some(slot) = self.tokens.get_mut(&token_id) {
                slot.state = TokenState::RejectedStale;
            }
            return encode_json(json!({
                "ok": false,
                "code": "stale_revision",
                "token_id": existing.token_id,
                "scope_id": existing.scope_id,
                "active_rev": active_rev,
                "base_rev": existing.base_rev,
                "rev": existing.rev,
                "water_revision": existing.water_revision,
                "brick_count": existing.brick_count,
                "state": TokenState::RejectedStale.as_str()
            }));
        }

        self.active_revisions
            .insert(existing.scope_id.clone(), existing.rev);
        self.active_water_revisions
            .insert(existing.scope_id.clone(), existing.water_revision);
        let prev_epoch = self
            .highest_epoch_by_region
            .get(&existing.region_key)
            .copied()
            .unwrap_or(0);
        if existing.epoch >= prev_epoch {
            self.highest_epoch_by_region
                .insert(existing.region_key.clone(), existing.epoch);
        }

        if let Some(slot) = self.tokens.get_mut(&token_id) {
            slot.state = TokenState::Committed;
        }

        encode_json(json!({
            "ok": true,
            "token_id": existing.token_id,
            "scope_id": existing.scope_id,
            "base_rev": existing.base_rev,
            "rev": existing.rev,
            "water_revision": existing.water_revision,
            "brick_count": existing.brick_count,
            "collider_change_count": existing.collider_change_count,
            "portal_change_count": existing.portal_change_count,
            "state": TokenState::Committed.as_str()
        }))
    }

    /// Cancel a staged token without mutating active revision state.
    #[func]
    pub fn cancel_token(&mut self, token_id: i64) -> GString {
        let Some(slot) = self.tokens.get_mut(&token_id) else {
            return encode_json(json!({
                "ok": false,
                "code": "not_found",
                "token_id": token_id,
                "state": "unknown"
            }));
        };

        if slot.state == TokenState::Committed {
            return encode_json(json!({
                "ok": false,
                "code": "already_committed",
                "token_id": slot.token_id,
                "scope_id": slot.scope_id,
                "rev": slot.rev,
                "state": slot.state.as_str()
            }));
        }

        slot.state = TokenState::Cancelled;
        encode_json(json!({
            "ok": true,
            "token_id": slot.token_id,
            "scope_id": slot.scope_id,
            "base_rev": slot.base_rev,
            "rev": slot.rev,
            "water_revision": slot.water_revision,
            "brick_count": slot.brick_count,
            "state": TokenState::Cancelled.as_str()
        }))
    }

    /// Cancel all in-flight staged tokens belonging to `scope_id` (cross-domain cancel).
    #[func]
    pub fn cancel_scope(&mut self, scope_id: GString) -> GString {
        let target = scope_id.to_string();
        let seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);
        self.cancelled_scope_seq.insert(target.clone(), seq);

        let mut cancelled_ids: Vec<i64> = Vec::new();
        for token in self.tokens.values_mut() {
            if token.scope_id == target && token.state == TokenState::Staged {
                token.state = TokenState::Cancelled;
                cancelled_ids.push(token.token_id);
            }
        }

        encode_json(json!({
            "ok": true,
            "scope_id": target,
            "cancelled_count": cancelled_ids.len(),
            "cancelled_token_ids": cancelled_ids
        }))
    }

    /// Return the currently committed active revision for `scope_id` (0 if unset).
    #[func]
    pub fn get_active_revision(&self, scope_id: GString) -> i64 {
        let rev = self
            .active_revisions
            .get(&scope_id.to_string())
            .copied()
            .unwrap_or(0);
        rev.min(i64::MAX as u64) as i64
    }

    /// Return the number of currently staged (pending) swap tokens.
    #[func]
    pub fn get_pending_count(&self) -> i32 {
        let count = self
            .tokens
            .values()
            .filter(|t| t.state == TokenState::Staged)
            .count();
        count.min(i32::MAX as usize) as i32
    }

    /// Reset all staged tokens and active revisions.
    #[func]
    pub fn reset(&mut self) {
        self.next_token_id = 1;
        self.next_seq = 1;
        self.active_revisions.clear();
        self.active_water_revisions.clear();
        self.highest_epoch_by_region.clear();
        self.cancelled_scope_seq.clear();
        self.tokens.clear();
        self.journal = None;
    }

    /// Install a region baseline. Invalid input preserves the active journal.
    #[func]
    pub fn configure_edit_journal_json(&mut self, baseline_json: GString) -> GString {
        let baseline: Result<VoxelEditBaseline, _> =
            serde_json::from_str(&baseline_json.to_string());
        match baseline
            .map_err(VoxelJournalError::from)
            .and_then(VoxelEditJournal::new)
        {
            Ok(journal) => {
                self.journal = Some(journal);
                encode_json(json!({"ok": true, "revision": 0}))
            }
            Err(error) => journal_error(error),
        }
    }

    /// Submit a damage, excavation, placement or settled-rubble command at the
    /// current revision. The returned receipt also becomes available to pollers.
    #[func]
    pub fn apply_voxel_edit_json(
        &mut self,
        expected_revision: i64,
        command_json: GString,
    ) -> GString {
        let Some(journal) = &mut self.journal else {
            return missing_journal();
        };
        let Ok(revision) = u64::try_from(expected_revision) else {
            return journal_error(VoxelJournalError::Invalid("negative expected revision"));
        };
        let command: Result<VoxelEditCommand, _> = serde_json::from_str(&command_json.to_string());
        match command
            .map_err(VoxelJournalError::from)
            .and_then(|command| journal.apply(revision, command))
        {
            Ok(receipt) => encode_json(json!({"ok": true, "receipt": receipt})),
            Err(error) => journal_error(error),
        }
    }

    /// Poll using an exclusive revision; multiple consumers can keep independent
    /// cursors. Bounds are inclusive world voxel coordinates. For Godot AABBs,
    /// the origin is min * voxel_size and the extent is (max - min + 1) * voxel_size.
    #[func]
    pub fn poll_edit_dirty_json(&self, after_revision: i64, limit: i32) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        let Ok(after) = u64::try_from(after_revision) else {
            return journal_error(VoxelJournalError::Invalid("negative poll revision"));
        };
        if after > journal.revision() {
            return journal_error(VoxelJournalError::Stale {
                expected: after,
                current: journal.revision(),
            });
        }
        let edits: Vec<_> = journal
            .receipts_after(after, limit.clamp(0, 128) as usize)
            .iter()
            .map(|receipt| {
                json!({
                    "revision": receipt.revision,
                    "nav_dirty": receipt.nav_dirty,
                    "collision_dirty": receipt.collision_dirty,
                    "route_disruptions": receipt.route_disruptions,
                })
            })
            .collect();
        encode_json(json!({
            "ok": true,
            "revision": journal.revision(),
            "next_after_revision": after + edits.len() as u64,
            "scope": journal.scope(),
            "voxel_size_meters": journal.voxel_size_meters(),
            "edits": edits,
        }))
    }

    /// Workers apply these cells to a baseline brick before mesh/collision generation.
    #[func]
    pub fn voxel_brick_overlay_json(&self, brick: Vector3i) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        let coord = [brick.x, brick.y, brick.z];
        let cells: Vec<_> = journal.brick_overrides(coord).collect();
        encode_json(json!({
            "ok": true,
            "revision": journal.brick_revision(coord),
            "brick": coord,
            "cells": cells,
        }))
    }

    #[func]
    pub fn fracture_clusters_json(&self, revision: i64) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        match u64::try_from(revision)
            .ok()
            .and_then(|revision| journal.receipt(revision))
        {
            Some(receipt) => encode_json(json!({"ok": true, "clusters": receipt.clusters})),
            None => encode_json(json!({"ok": false, "code": "revision_not_found"})),
        }
    }

    /// Accepts the same authored ID for walls, bridge spans and buildings.
    #[func]
    pub fn structure_status_json(&self, structure_id: GString) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        match journal.structure_status(&structure_id.to_string()) {
            Some(status) => encode_json(json!({"ok": true, "structure": status})),
            None => encode_json(json!({"ok": false, "code": "structure_not_found"})),
        }
    }

    #[func]
    pub fn route_status_json(&self, route_id: GString) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        match journal.route_status(&route_id.to_string()) {
            Some(status) => encode_json(json!({"ok": true, "status": status})),
            None => encode_json(json!({"ok": false, "code": "route_not_found"})),
        }
    }

    #[func]
    pub fn edit_journal_snapshot_json(&self) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        match journal.snapshot() {
            Ok(snapshot) => encode_json(json!({"ok": true, "snapshot": snapshot})),
            Err(error) => journal_error(error),
        }
    }

    #[func]
    pub fn restore_edit_journal_json(&mut self, snapshot: GString) -> GString {
        match VoxelEditJournal::restore(&snapshot.to_string()) {
            Ok(journal) => {
                let revision = journal.revision();
                self.journal = Some(journal);
                encode_json(json!({"ok": true, "revision": revision}))
            }
            Err(error) => journal_error(error),
        }
    }

    #[func]
    pub fn edit_journal_digest_json(&self) -> GString {
        let Some(journal) = &self.journal else {
            return missing_journal();
        };
        match journal.digest() {
            Ok(digest) => encode_json(json!({"ok": true, "sha256": digest})),
            Err(error) => journal_error(error),
        }
    }
}

fn journal_error(error: VoxelJournalError) -> GString {
    let code = match &error {
        VoxelJournalError::Stale { .. } => "stale_revision",
        VoxelJournalError::Digest => "digest_mismatch",
        VoxelJournalError::Edit(reject) => reject.code.as_str(),
        _ => "invalid_schema",
    };
    encode_json(json!({"ok": false, "code": code, "reason": error.to_string()}))
}

fn missing_journal() -> GString {
    encode_json(json!({"ok": false, "code": "journal_uninitialized"}))
}
