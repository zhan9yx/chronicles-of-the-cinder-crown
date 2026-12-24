//! GDExtension bridge exposing the unified full-world quest graph & runtime
//! (`seed_core::quest_graph::{QuestState, discover, advance}`) to Godot 4.x (`WorldQuestService` / M4-01).

use godot::prelude::*;
use seed_core::entity::EntityId;
use seed_core::event_bus::{Audience, WorldEvent};
use seed_core::quest_graph::{QuestState, advance, discover};
use seed_core::serde_json::{self, Value, json};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedQuestRuntimeNode {
    base: Base<Node>,
    state: QuestState,
    next_seq: u64,
}

#[godot_api]
impl INode for SeedQuestRuntimeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            state: QuestState::with_full_world_defaults(),
            next_seq: 1,
        }
    }
}

#[godot_api]
impl SeedQuestRuntimeNode {
    /// Load a compiled full-world quest graph (`UnifiedQuestBundle`, `CompiledStory`,
    /// or `StoryTopology` JSON; pass `""` or `"default"` to load the built-in full-world graph).
    #[func]
    pub fn load_compiled_quests(&mut self, compiled_json: GString) -> GString {
        let raw = compiled_json.to_string();
        match QuestState::from_compiled_json(&raw) {
            Ok(loaded) => {
                let report = loaded.verify_reachability_and_manifest();
                self.state = loaded;
                self.next_seq = 1;
                match report {
                    Ok(summary) => serialize_json(json!({
                        "ok": true,
                        "quest_count": summary.quest_count,
                        "region_counts": summary.region_counts,
                        "starter_quest_ids": summary.starter_quest_ids,
                        "world_ending_quests": summary.world_ending_quests,
                        "fallback_links": summary.fallback_links,
                        "content_digest": summary.content_digest,
                    })),
                    Err(err) => error_json(&err.to_string()),
                }
            }
            Err(err) => error_json(&err.to_string()),
        }
    }

    /// Query eligible [`QuestOffer`] entries for `actor_id` given a JSON `WorldEvent`
    /// (read-only, deterministic).
    #[func]
    pub fn discover_offers(&self, actor_id: i64, event_json: GString) -> GString {
        let actor = EntityId(actor_id.max(0) as u64);
        match parse_world_event(&event_json.to_string(), Some(actor), None) {
            Ok(event) => {
                let offers = discover(actor, &event, &self.state);
                serialize_json(json!({
                    "ok": true,
                    "actor_id": actor.0,
                    "offer_count": offers.len(),
                    "offers": offers,
                }))
            }
            Err(err) => error_json(&err),
        }
    }

    /// Accept a ready or offered quest for `actor_id` at `tick` via authoritative `advance`.
    #[func]
    pub fn accept_quest(&mut self, actor_id: i64, quest_id: GString, tick: i64) -> GString {
        let actor = EntityId(actor_id.max(0) as u64);
        let qid = quest_id.to_string();
        let seq = self.alloc_seq();
        let event = WorldEvent {
            seq,
            tick: tick.max(0) as u64,
            priority: 0,
            domain: "quest".to_string(),
            kind: "quest_accept".to_string(),
            actor_id: Some(actor),
            entity_key: qid.clone(),
            audience: Audience::Public,
            payload_json: json!({ "quest_id": qid }).to_string(),
        };
        match advance(&mut self.state, &event) {
            Ok(deltas) => serialize_json(json!({
                "ok": true,
                "quest_id": event.entity_key,
                "delta_count": deltas.len(),
                "deltas": deltas,
            })),
            Err(err) => error_json(&err.to_string()),
        }
    }

    /// Dispatch a world or quest event JSON into the authoritative quest runtime (`advance`).
    #[func]
    pub fn dispatch_world_event(&mut self, event_json: GString) -> GString {
        let fallback_seq = self.alloc_seq();
        match parse_world_event(&event_json.to_string(), None, Some(fallback_seq)) {
            Ok(event) => match advance(&mut self.state, &event) {
                Ok(deltas) => {
                    let active_count = self.state.active_journal().len();
                    let completed_count = self.state.completed_endings().len();
                    serialize_json(json!({
                        "ok": true,
                        "event_seq": event.seq,
                        "delta_count": deltas.len(),
                        "deltas": deltas,
                        "active_count": active_count,
                        "completed_count": completed_count,
                        "cumulative_gold": self.state.reward_ledger.cumulative_gold(),
                        "cumulative_xp": self.state.reward_ledger.cumulative_xp(),
                        "faction_standings": self.state.reward_ledger.all_faction_standings(),
                    }))
                }
                Err(err) => error_json(&err.to_string()),
            },
            Err(err) => error_json(&err),
        }
    }

    /// Return the HUD-ready active journal payload (tracked quest first, player-relevant entries only).
    #[func]
    pub fn get_active_journal(&self) -> GString {
        let entries = self.state.active_journal();
        serialize_json(json!({
            "ok": true,
            "tracked_quest_id": self.state.runtime.tracked_quest(),
            "entry_count": entries.len(),
            "entries": entries,
        }))
    }

    /// Return all completed quest endings and world endings in deterministic order.
    #[func]
    pub fn get_completed_endings(&self) -> GString {
        let endings = self.state.completed_endings();
        let world_endings: Vec<_> = endings.iter().filter(|e| e.is_world_ending).collect();
        serialize_json(json!({
            "ok": true,
            "ending_count": endings.len(),
            "world_ending_count": world_endings.len(),
            "endings": endings,
            "world_endings": world_endings,
        }))
    }

    /// Capture the complete authoritative quest runtime state (including idempotent payout keys
    /// and faction standings) as canonical JSON for save files.
    #[func]
    pub fn capture_state_json(&self) -> GString {
        match self.state.capture_state_json() {
            Ok(json_str) => GString::from(json_str.as_str()),
            Err(err) => error_json(&err.to_string()),
        }
    }

    /// Restore full quest runtime state from a previously captured JSON snapshot.
    #[func]
    pub fn restore_state_json(&mut self, state_json: GString) -> GString {
        match QuestState::restore_state_json(&state_json.to_string()) {
            Ok(restored) => {
                let quest_count = restored.runtime.compiled().quests.len();
                let claimed_payout_count = restored.reward_ledger.payout_count();
                let completed_ending_count = restored.completed_endings().len();
                self.state = restored;
                serialize_json(json!({
                    "ok": true,
                    "quest_count": quest_count,
                    "claimed_payout_count": claimed_payout_count,
                    "completed_ending_count": completed_ending_count,
                }))
            }
            Err(err) => error_json(&err.to_string()),
        }
    }

    fn alloc_seq(&mut self) -> u64 {
        let seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);
        seq
    }
}

fn parse_world_event(
    raw_json: &str,
    default_actor: Option<EntityId>,
    fallback_seq: Option<u64>,
) -> Result<WorldEvent, String> {
    let value: Value =
        serde_json::from_str(raw_json).map_err(|err| format!("invalid event json: {err}"))?;

    // Fast path: full canonical WorldEvent struct JSON.
    if value.get("payload_json").is_some()
        && value.get("kind").is_some()
        && value.get("tick").is_some()
    {
        if let Ok(mut parsed) = serde_json::from_value::<WorldEvent>(value.clone()) {
            if parsed.actor_id.is_none() {
                parsed.actor_id = default_actor;
            }
            if parsed.seq == 0 {
                if let Some(seq) = fallback_seq {
                    parsed.seq = seq;
                }
            }
            return Ok(parsed);
        }
    }

    let obj = value
        .as_object()
        .ok_or_else(|| "event json must be an object".to_string())?;
    let kind = obj
        .get("kind")
        .and_then(|v| v.as_str())
        .filter(|s| !s.trim().is_empty())
        .ok_or_else(|| "event json missing non-empty 'kind'".to_string())?
        .to_string();
    let tick = obj.get("tick").and_then(|v| v.as_u64()).unwrap_or(0);
    let seq = obj
        .get("seq")
        .and_then(|v| v.as_u64())
        .unwrap_or_else(|| fallback_seq.unwrap_or(0));
    let priority = obj.get("priority").and_then(|v| v.as_u64()).unwrap_or(0) as u32;
    let domain = obj
        .get("domain")
        .and_then(|v| v.as_str())
        .unwrap_or("quest")
        .to_string();
    let actor_id = obj
        .get("actor_id")
        .and_then(|v| v.as_u64())
        .map(EntityId)
        .or(default_actor);
    let entity_key = obj
        .get("entity_key")
        .and_then(|v| v.as_str())
        .or_else(|| obj.get("quest_id").and_then(|v| v.as_str()))
        .unwrap_or("")
        .to_string();
    let payload_json = if let Some(raw_payload) = obj.get("payload_json").and_then(|v| v.as_str()) {
        raw_payload.to_string()
    } else if let Some(payload_val) = obj.get("payload") {
        payload_val.to_string()
    } else {
        value.to_string()
    };

    Ok(WorldEvent {
        seq,
        tick,
        priority,
        domain,
        kind,
        actor_id,
        entity_key,
        audience: Audience::Public,
        payload_json,
    })
}

fn serialize_json(value: Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(s) => GString::from(s.as_str()),
        Err(err) => {
            godot_error!("SeedQuestRuntimeNode serialize error: {}", err);
            GString::from("{\"ok\":false,\"error\":\"serialization_failed\"}")
        }
    }
}

fn error_json(message: &str) -> GString {
    serialize_json(json!({
        "ok": false,
        "error": message,
    }))
}
