class_name CombatFeedback
extends Node

## Authoritative combat feedback dispatcher (Blueprint §3.4 310B).
##
## Guarantees:
## - SFX, camera shake, and skill trails ONLY consume published action sequence numbers.
## - Unpublished or non-positive action_seq calls fail closed with "UnpublishedActionSeq".
## - Deduplicates duplicate triggers for the same (action_seq, channel).
## - Tracks input-to-feedback latency in milliseconds for live telemetry.
##
## M3-08 dual-mode tactile layer (data-only, zero nodes, zero RIDs):
## - Hit-stop scheduler (max-merge, capped) with a frame time-scale readout.
## - Directional recoil impulse that decays in place without per-frame allocation.
## - Weapon intent swing/impact cues (slash, thrust, heavy smash, bow draw/release,
##   crossbow reload/fire, shield block/parry, staff spellcast, dodge roll).
## - Fixed-capacity enemy telegraph marker pool styled per M3-07 archetype.
## - Elemental reaction hooks normalized to wet / shock / burn / freeze families.
## - Status-driven per-target feedback profiles.

signal hit_stop_started(duration_s: float, source: String)
signal elemental_feedback(family: String, target_id: String, profile: Dictionary)
signal telegraph_posted(actor_id: String, archetype: String, intent_kind: String)

const HIT_STOP_MAX_S: float = 0.12
const HIT_STOP_TIME_SCALE: float = 0.05
const RECOIL_DECAY_PER_S: float = 14.0
const RECOIL_MAX: float = 1.5
const TELEGRAPH_POOL_CAPACITY: int = 16

const WEAPON_INTENT_CUES: Dictionary = {
	"melee_slash": {"swing_cue": "sword_swing", "impact_cue": "hit_impact", "shake": 0.22, "hitstop_s": 0.045, "recoil": 0.30},
	"melee_thrust": {"swing_cue": "thrust_whoosh", "impact_cue": "hit_pierce", "shake": 0.16, "hitstop_s": 0.040, "recoil": 0.22},
	"melee_heavy_smash": {"swing_cue": "heavy_swing", "impact_cue": "hit_crush", "shake": 0.48, "hitstop_s": 0.085, "recoil": 0.70},
	"bow_draw": {"swing_cue": "bow_creak", "impact_cue": "", "shake": 0.0, "hitstop_s": 0.0, "recoil": 0.0},
	"bow_release": {"swing_cue": "bow_release", "impact_cue": "arrow_thunk", "shake": 0.10, "hitstop_s": 0.036, "recoil": 0.18},
	"crossbow_reload": {"swing_cue": "crossbow_crank", "impact_cue": "", "shake": 0.0, "hitstop_s": 0.0, "recoil": 0.0},
	"crossbow_fire": {"swing_cue": "crossbow_snap", "impact_cue": "bolt_thunk", "shake": 0.20, "hitstop_s": 0.042, "recoil": 0.42},
	"shield_block": {"swing_cue": "shield_raise", "impact_cue": "shield_block", "shake": 0.26, "hitstop_s": 0.050, "recoil": 0.55},
	"shield_parry": {"swing_cue": "shield_raise", "impact_cue": "parry_ring", "shake": 0.34, "hitstop_s": 0.070, "recoil": 0.25},
	"staff_spellcast": {"swing_cue": "spell_charge", "impact_cue": "spell_burst", "shake": 0.18, "hitstop_s": 0.038, "recoil": 0.12},
	"dodge_roll": {"swing_cue": "dodge_whoosh", "impact_cue": "", "shake": 0.10, "hitstop_s": 0.0, "recoil": 0.0},
}

const ELEMENTAL_FAMILY_ALIASES: Dictionary = {
	"wet": "wet", "water": "wet", "vaporize_dampen": "wet", "extinguish": "wet", "steam_extinguish": "wet", "steam": "wet",
	"shock": "shock", "shocked": "shock", "lightning": "shock", "electric": "shock", "electro_charged": "shock",
	"burn": "burn", "burning": "burn", "fire": "burn", "oil_ignition": "burn", "oil_ignition_chain": "burn", "melt": "burn",
	"freeze": "freeze", "frozen": "freeze", "chilled": "freeze", "ice": "freeze", "frost": "freeze", "flash_freeze_surface": "freeze", "melt_surface": "freeze",
}

const ELEMENTAL_FAMILY_PROFILES: Dictionary = {
	"wet": {"tint": Color(0.36, 0.62, 0.95, 1.0), "pulse_hz": 0.8, "shake": 0.0, "cue_id": "splash", "priority": 1},
	"shock": {"tint": Color(0.82, 0.86, 1.0, 1.0), "pulse_hz": 9.0, "shake": 0.18, "cue_id": "zap_crackle", "priority": 3},
	"burn": {"tint": Color(1.0, 0.48, 0.16, 1.0), "pulse_hz": 3.2, "shake": 0.08, "cue_id": "fire_whoomp", "priority": 4},
	"freeze": {"tint": Color(0.70, 0.92, 1.0, 1.0), "pulse_hz": 0.4, "shake": 0.12, "cue_id": "ice_crack", "priority": 2},
}

const ARCHETYPE_TELEGRAPH_STYLES: Dictionary = {
	"melee_bruiser": {"shape": "cone", "color": Color(0.95, 0.38, 0.20, 1.0)},
	"shield_warden": {"shape": "arc", "color": Color(0.80, 0.78, 0.60, 1.0)},
	"ranged_archer": {"shape": "line", "color": Color(0.95, 0.85, 0.30, 1.0)},
	"elemental_caster": {"shape": "circle", "color": Color(0.55, 0.45, 1.0, 1.0)},
	"skirmisher_mobile": {"shape": "dash", "color": Color(0.40, 0.95, 0.60, 1.0)},
	"crowd_controller": {"shape": "ring", "color": Color(0.40, 0.80, 1.0, 1.0)},
	"pack_ecology_swarm": {"shape": "pounce", "color": Color(0.85, 0.55, 0.30, 1.0)},
	"apex_boss": {"shape": "zone", "color": Color(1.0, 0.18, 0.12, 1.0)},
}

var _published_actions: Dictionary = {}
var _consumed_channels: Dictionary = {}
var _feedback_log: Array[Dictionary] = []
var last_input_to_feedback_ms: int = 0
var rejected_count: int = 0

signal feedback_dispatched(event: Dictionary)
signal feedback_rejected(action_seq: int, channel: String, reason: String)


func publish_action(action_seq: int, meta: Dictionary = {}) -> bool:
	if action_seq <= 0:
		return false
	_published_actions[action_seq] = meta.duplicate(true)
	return true


func is_action_published(action_seq: int) -> bool:
	return action_seq > 0 and _published_actions.has(action_seq)


func trigger_sfx(
	action_seq: int,
	cue_id: String,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(action_seq, "sfx", {"cue_id": cue_id}, input_timestamp_ms, feedback_timestamp_ms)


func trigger_shake(
	action_seq: int,
	intensity: float,
	duration_ms: int,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"shake",
		{
			"intensity": clampf(intensity, 0.0, 2.0),
			"duration_ms": maxi(0, duration_ms),
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func trigger_skill_trail(
	action_seq: int,
	skill_id: String,
	origin: Vector3,
	target: Vector3,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"skill_trail",
		{
			"skill_id": skill_id,
			"origin": origin,
			"target": target,
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func _dispatch(
	action_seq: int,
	channel: String,
	payload: Dictionary,
	input_timestamp_ms: int,
	feedback_timestamp_ms: int
) -> Dictionary:
	if not is_action_published(action_seq):
		rejected_count += 1
		feedback_rejected.emit(action_seq, channel, "UnpublishedActionSeq")
		return {
			"ok": false,
			"reason": "UnpublishedActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	var dedup_key: String = "%d:%s" % [action_seq, channel]
	if _consumed_channels.has(dedup_key):
		return {
			"ok": false,
			"reason": "DuplicateFeedbackForActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	_consumed_channels[dedup_key] = true
	var latency_ms: int = maxi(0, feedback_timestamp_ms - input_timestamp_ms) if feedback_timestamp_ms >= input_timestamp_ms else 0
	last_input_to_feedback_ms = latency_ms

	var record: Dictionary = {
		"ok": true,
		"action_seq": action_seq,
		"channel": channel,
		"payload": payload,
		"latency_ms": latency_ms,
	}
	_feedback_log.append(record)
	feedback_dispatched.emit(record)
	return record


func get_feedback_log() -> Array[Dictionary]:
	return _feedback_log.duplicate(true)


func clear_state() -> void:
	_published_actions.clear()
	_consumed_channels.clear()
	_feedback_log.clear()
	last_input_to_feedback_ms = 0
	rejected_count = 0
	_hit_stop_remaining_s = 0.0
	_hit_stop_count = 0
	_recoil = Vector3.ZERO
	for slot: Dictionary in _telegraph_pool:
		slot["active"] = false
		slot["remaining_ms"] = 0
	_elemental_hooks.clear()
	_status_feedback.clear()


# =============================================================================
# M3-08 Hit-Stop Scheduler, Recoil, Weapon Cues, Telegraphs, Elemental & Status
# =============================================================================

var _hit_stop_remaining_s: float = 0.0
var _hit_stop_count: int = 0
var _recoil: Vector3 = Vector3.ZERO
var _telegraph_pool: Array[Dictionary] = _build_telegraph_pool()
var _elemental_hooks: Dictionary = {} # family -> Array[Callable]
var _status_feedback: Dictionary = {} # target_id -> {status_id: family}


static func _build_telegraph_pool() -> Array[Dictionary]:
	var pool: Array[Dictionary] = []
	for i: int in TELEGRAPH_POOL_CAPACITY:
		pool.append({
			"active": false, "actor_id": "", "archetype": "", "intent_kind": "", "weapon_id": "",
			"target_id": "", "position": Vector3.ZERO, "radius_m": 0.0, "windup_ms": 0,
			"remaining_ms": 0, "shape": "circle", "color": Color.WHITE,
		})
	return pool


## Schedule a hit-stop freeze; overlapping requests keep the longest remaining window.
func schedule_hit_stop(duration_s: float, source: String = "") -> float:
	var dur: float = clampf(duration_s, 0.0, HIT_STOP_MAX_S)
	if dur <= 0.0:
		return _hit_stop_remaining_s
	if dur > _hit_stop_remaining_s:
		_hit_stop_remaining_s = dur
	_hit_stop_count += 1
	hit_stop_started.emit(dur, source)
	return _hit_stop_remaining_s


func is_hit_stopped() -> bool:
	return _hit_stop_remaining_s > 0.0


func get_hit_stop_remaining() -> float:
	return _hit_stop_remaining_s


func get_hit_stop_count() -> int:
	return _hit_stop_count


## Add a directional recoil impulse (world space); magnitudes accumulate up to RECOIL_MAX.
func push_recoil(world_dir: Vector3, strength: float) -> Vector3:
	if world_dir.length_squared() <= 1e-6 or strength <= 0.0:
		return _recoil
	_recoil += world_dir.normalized() * strength
	if _recoil.length() > RECOIL_MAX:
		_recoil = _recoil.normalized() * RECOIL_MAX
	return _recoil


func get_recoil_offset() -> Vector3:
	return _recoil


## Advance hit-stop, recoil and telegraph timers in place. Returns the frame time scale
## (HIT_STOP_TIME_SCALE while frozen, otherwise 1.0). Allocates nothing.
func step(delta: float) -> float:
	var dt: float = maxf(0.0, delta)
	var scale: float = 1.0
	if _hit_stop_remaining_s > 0.0:
		scale = HIT_STOP_TIME_SCALE
		_hit_stop_remaining_s = maxf(0.0, _hit_stop_remaining_s - dt)
	if _recoil != Vector3.ZERO:
		_recoil = _recoil * maxf(0.0, 1.0 - RECOIL_DECAY_PER_S * dt)
		if _recoil.length_squared() < 1e-6:
			_recoil = Vector3.ZERO
	var dt_ms: int = int(round(dt * 1000.0))
	for slot: Dictionary in _telegraph_pool:
		if not slot["active"]:
			continue
		var rem: int = int(slot["remaining_ms"]) - dt_ms
		slot["remaining_ms"] = maxi(0, rem)
		if rem <= 0:
			slot["active"] = false
	return scale


## Play a weapon intent cue gated on a published action_seq. `phase` is "swing" or "impact".
## Impact also schedules hit-stop, camera shake and recoil along `world_dir`.
func play_weapon_intent(
	action_seq: int,
	intent_id: String,
	phase: String,
	world_dir: Vector3 = Vector3.ZERO,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	var cue: Dictionary = WEAPON_INTENT_CUES.get(intent_id, {})
	if cue.is_empty():
		return {"ok": false, "reason": "UnknownWeaponIntent", "intent_id": intent_id}
	if phase == "swing":
		var swing_id: String = str(cue["swing_cue"])
		return _dispatch(action_seq, "sfx_swing", {"cue_id": swing_id, "intent_id": intent_id}, input_timestamp_ms, feedback_timestamp_ms)
	if phase != "impact":
		return {"ok": false, "reason": "UnknownCuePhase", "phase": phase}
	var impact_id: String = str(cue["impact_cue"])
	if impact_id.is_empty():
		return {"ok": false, "reason": "IntentHasNoImpact", "intent_id": intent_id}
	var res: Dictionary = _dispatch(action_seq, "sfx_impact", {"cue_id": impact_id, "intent_id": intent_id}, input_timestamp_ms, feedback_timestamp_ms)
	if not bool(res.get("ok", false)):
		return res
	var shake: float = float(cue["shake"])
	if shake > 0.0:
		_dispatch(action_seq, "shake_impact", {"intensity": shake, "duration_ms": 90}, input_timestamp_ms, feedback_timestamp_ms)
	schedule_hit_stop(float(cue["hitstop_s"]), intent_id)
	push_recoil(world_dir, float(cue["recoil"]))
	return res


## Post or refresh an enemy telegraph marker in the fixed pool. Returns the slot index or -1.
func post_telegraph(
	actor_id: String,
	archetype: String,
	intent_kind: String,
	world_pos: Vector3,
	windup_ms: int,
	radius_m: float = 1.0,
	target_id: String = "",
	weapon_id: String = ""
) -> int:
	if actor_id.is_empty():
		return -1
	var idx: int = -1
	var free_idx: int = -1
	for i: int in _telegraph_pool.size():
		var slot: Dictionary = _telegraph_pool[i]
		if slot["active"] and slot["actor_id"] == actor_id:
			idx = i
			break
		if free_idx < 0 and not slot["active"]:
			free_idx = i
	if idx < 0:
		idx = free_idx
	if idx < 0:
		return -1
	var style: Dictionary = ARCHETYPE_TELEGRAPH_STYLES.get(archetype, {"shape": "circle", "color": Color.WHITE})
	var s: Dictionary = _telegraph_pool[idx]
	s["active"] = true
	s["actor_id"] = actor_id
	s["archetype"] = archetype
	s["intent_kind"] = intent_kind
	s["weapon_id"] = weapon_id
	s["target_id"] = target_id
	s["position"] = world_pos
	s["radius_m"] = maxf(0.1, radius_m)
	s["windup_ms"] = maxi(0, windup_ms)
	s["remaining_ms"] = maxi(1, windup_ms)
	s["shape"] = style["shape"]
	s["color"] = style["color"]
	telegraph_posted.emit(actor_id, archetype, intent_kind)
	return idx


func clear_telegraph(actor_id: String) -> void:
	for slot: Dictionary in _telegraph_pool:
		if slot["active"] and slot["actor_id"] == actor_id:
			slot["active"] = false
			slot["remaining_ms"] = 0


func get_active_telegraphs() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for slot: Dictionary in _telegraph_pool:
		if slot["active"]:
			out.append(slot.duplicate())
	return out


func get_telegraph_pool_capacity() -> int:
	return _telegraph_pool.size()


static func elemental_family(reaction_or_status: String) -> String:
	return str(ELEMENTAL_FAMILY_ALIASES.get(reaction_or_status.strip_edges().to_lower(), ""))


func register_elemental_hook(family: String, hook: Callable) -> bool:
	if not ELEMENTAL_FAMILY_PROFILES.has(family) or not hook.is_valid():
		return false
	var hooks: Array = _elemental_hooks.get(family, [])
	if not hooks.has(hook):
		hooks.append(hook)
	_elemental_hooks[family] = hooks
	return true


func unregister_elemental_hook(family: String, hook: Callable) -> void:
	var hooks: Array = _elemental_hooks.get(family, [])
	hooks.erase(hook)
	if hooks.is_empty():
		_elemental_hooks.erase(family)


## Route a Rust elemental reaction / status id (e.g. `electro_charged`, `burning`) to its
## wet / shock / burn / freeze family, invoke registered hooks and emit `elemental_feedback`.
func notify_elemental_reaction(reaction_or_status: String, target_id: String, world_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var family: String = elemental_family(reaction_or_status)
	if family.is_empty():
		return {"ok": false, "reason": "UnknownElementalReaction", "reaction": reaction_or_status}
	var profile: Dictionary = (ELEMENTAL_FAMILY_PROFILES[family] as Dictionary).duplicate()
	profile["family"] = family
	profile["reaction"] = reaction_or_status
	profile["target_id"] = target_id
	profile["position"] = world_pos
	var hooks: Array = _elemental_hooks.get(family, [])
	for hook: Callable in hooks:
		if hook.is_valid():
			hook.call(profile)
	elemental_feedback.emit(family, target_id, profile)
	return {"ok": true, "family": family, "profile": profile, "hooks_invoked": hooks.size()}


## Track a status on a target so HUD / rigs can read the dominant feedback tint.
func set_status_feedback(target_id: String, status_id: String, active: bool) -> void:
	var family: String = elemental_family(status_id)
	if target_id.is_empty() or family.is_empty():
		return
	var per_target: Dictionary = _status_feedback.get(target_id, {})
	if active:
		per_target[status_id] = family
		_status_feedback[target_id] = per_target
	else:
		per_target.erase(status_id)
		if per_target.is_empty():
			_status_feedback.erase(target_id)


func get_status_feedback(target_id: String) -> Dictionary:
	var per_target: Dictionary = _status_feedback.get(target_id, {})
	var best_family: String = ""
	var best_priority: int = -1
	for status_id: Variant in per_target:
		var fam: String = str(per_target[status_id])
		var pri: int = int((ELEMENTAL_FAMILY_PROFILES[fam] as Dictionary)["priority"])
		if pri > best_priority:
			best_priority = pri
			best_family = fam
	if best_family.is_empty():
		return {"active": false, "target_id": target_id, "statuses": []}
	var profile: Dictionary = (ELEMENTAL_FAMILY_PROFILES[best_family] as Dictionary).duplicate()
	profile["active"] = true
	profile["family"] = best_family
	profile["target_id"] = target_id
	profile["statuses"] = per_target.keys()
	return profile
