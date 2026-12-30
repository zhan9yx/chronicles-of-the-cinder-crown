class_name RpgProgressionContract
extends RefCounted

## Decoupled BG3 x MMO Progression & Multi-System Skill Interface Contract (A3).
##
## Architectural intent:
##   - Freezes NO final XP curves, level caps, class balance tables, or skill-tree numbers.
##   - Provides one clean, extensible interface contract supporting:
##       1. BG3 Action-Economy Resource Slots (`ACTION`, `BONUS_ACTION`, `REACTION`, `MOVEMENT_M`)
##          plus open pluggable per-system resource pools (`spell_slots`, `stamina`, `mana`,
##          `qi`, `focus`, `cooldown_s`, or custom system pools).
##       2. Multi-System Skill Registry supporting arbitrary combat, magic, aura, profession,
##          and racial systems (`dnd_spell`, `martial_art`, `elemental_art`, `aura_passive`,
##          `profession_art`, `racial_trait`, plus open runtime system registration) with
##          unified tags, casting cost descriptors, and elemental chemistry stimulus hooks.
##       3. Pluggable XP / Level / Attribute / Slot Provider Interface (`ProgressionProvider`)
##          defaulting to a transparent pass-through placeholder (`PassthroughProgressionProvider`)
##          until final progression balance is locked.

const CONTRACT_SCHEMA_VERSION: int = 1

# BG3 Action-Economy Resource Slot Identifiers
const ACTION: String = "action"
const BONUS_ACTION: String = "bonus_action"
const REACTION: String = "reaction"
const MOVEMENT_M: String = "movement_m"

const CANONICAL_ACTION_SLOTS: Array[String] = [
	ACTION,
	BONUS_ACTION,
	REACTION,
	MOVEMENT_M,
]

# Standard Pluggable Per-System Resource Pool Identifiers (open-ended; custom IDs allowed)
const POOL_SPELL_SLOTS: String = "spell_slots"
const POOL_STAMINA: String = "stamina"
const POOL_MANA: String = "mana"
const POOL_QI: String = "qi"
const POOL_FOCUS: String = "focus"
const POOL_COOLDOWN_S: String = "cooldown_s"

const STANDARD_RESOURCE_POOLS: Array[String] = [
	POOL_SPELL_SLOTS,
	POOL_STAMINA,
	POOL_MANA,
	POOL_QI,
	POOL_FOCUS,
	POOL_COOLDOWN_S,
]

# Canonical Multi-System Skill Domain Identifiers (open-ended; custom systems can be registered)
const SYSTEM_DND_SPELL: String = "dnd_spell"
const SYSTEM_MARTIAL_ART: String = "martial_art"
const SYSTEM_ELEMENTAL_ART: String = "elemental_art"
const SYSTEM_AURA_PASSIVE: String = "aura_passive"
const SYSTEM_PROFESSION_ART: String = "profession_art"
const SYSTEM_RACIAL_TRAIT: String = "racial_trait"

const CANONICAL_SKILL_SYSTEMS: Array[String] = [
	SYSTEM_DND_SPELL,
	SYSTEM_MARTIAL_ART,
	SYSTEM_ELEMENTAL_ART,
	SYSTEM_AURA_PASSIVE,
	SYSTEM_PROFESSION_ART,
	SYSTEM_RACIAL_TRAIT,
]

# Elemental Chemistry Stimulus Hooks (aligned with BotW Environmental Chemistry Spine)
const STIMULUS_FIRE: String = "fire"
const STIMULUS_WATER: String = "water"
const STIMULUS_ICE: String = "ice"
const STIMULUS_LIGHTNING: String = "lightning"
const STIMULUS_POISON: String = "poison"
const STIMULUS_PHYSICAL: String = "physical"

const CANONICAL_CHEMISTRY_STIMULI: Array[String] = [
	STIMULUS_FIRE,
	STIMULUS_WATER,
	STIMULUS_ICE,
	STIMULUS_LIGHTNING,
	STIMULUS_POISON,
	STIMULUS_PHYSICAL,
]


## Abstract base contract for pluggable XP, level, slot-unlock, and attribute progression rules.
## Any custom implementation may subclass `ProgressionProvider` OR duck-type these methods.
class ProgressionProvider extends RefCounted:
	func get_provider_id() -> String:
		return "abstract_provider"

	func is_placeholder() -> bool:
		return false

	## Evaluate an XP award event without mutating caller state.
	func evaluate_xp_award(_actor_state: Dictionary, _event_descriptor: Dictionary) -> Dictionary:
		return {
			"ok": false,
			"reason": "unimplemented_provider",
			"provider_id": get_provider_id(),
		}

	## Resolve level and progress metadata for a given cumulative XP total.
	func resolve_level_for_xp(_total_xp: float, _actor_state: Dictionary = {}) -> Dictionary:
		return {
			"ok": false,
			"reason": "unimplemented_provider",
			"provider_id": get_provider_id(),
		}

	## Resolve unlocked skill / resource / loadout slots for an actor state.
	func resolve_unlocked_slots(_actor_state: Dictionary, _registered_skills: Dictionary = {}) -> Dictionary:
		return {
			"ok": false,
			"reason": "unimplemented_provider",
			"provider_id": get_provider_id(),
		}

	## Optional hook for attribute / secondary stat modifiers derived from progression state.
	func resolve_attribute_modifiers(_actor_state: Dictionary) -> Dictionary:
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"modifiers": {},
		}


## Default transparent pass-through provider used while final BG3 x MMO balance numbers remain frozen.
## Applies zero hardcoded XP tables, zero level caps, and zero class-locked ceilings.
class PassthroughProgressionProvider extends ProgressionProvider:
	func get_provider_id() -> String:
		return "passthrough_placeholder"

	func is_placeholder() -> bool:
		return true

	func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
		var base_xp: float = maxf(0.0, float(event_descriptor.get("raw_xp", event_descriptor.get("xp", 0.0))))
		var current_xp: float = maxf(0.0, float(actor_state.get("total_xp", actor_state.get("xp", 0.0))))
		var next_xp: float = current_xp + base_xp
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"event_kind": str(event_descriptor.get("kind", "generic")),
			"raw_xp": base_xp,
			"awarded_xp": base_xp,
			"previous_total_xp": current_xp,
			"next_total_xp": next_xp,
		}

	func resolve_level_for_xp(total_xp: float, actor_state: Dictionary = {}) -> Dictionary:
		var safe_xp: float = maxf(0.0, total_xp)
		var preserved_level: int = maxi(1, int(actor_state.get("level", 1)))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"total_xp": safe_xp,
			"level": preserved_level,
			"next_level_xp": null,
			"curve_locked": false,
		}

	func resolve_unlocked_slots(actor_state: Dictionary, registered_skills: Dictionary = {}) -> Dictionary:
		var all_skill_ids: Array[String] = []
		for sid_v: Variant in registered_skills.keys():
			all_skill_ids.append(str(sid_v))
		all_skill_ids.sort()
		var custom_caps: Dictionary = {}
		var raw_caps: Variant = actor_state.get("slot_capacities", {})
		if raw_caps is Dictionary:
			custom_caps = (raw_caps as Dictionary).duplicate(true)
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"unlocked_skill_ids": all_skill_ids,
			"unbounded_slot_policy": true,
			"slot_capacities": custom_caps,
		}

	func resolve_attribute_modifiers(actor_state: Dictionary) -> Dictionary:
		var base_attrs: Dictionary = {}
		var raw_attrs: Variant = actor_state.get("attributes", {})
		if raw_attrs is Dictionary:
			base_attrs = (raw_attrs as Dictionary).duplicate(true)
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": true,
			"modifiers": base_attrs,
		}


var _provider: Object = null
var _registered_systems: Dictionary = {}
var _registered_stimuli: Dictionary = {}
var _skills_by_id: Dictionary = {}


func _init(initial_provider: Object = null) -> void:
	for sys_id: String in CANONICAL_SKILL_SYSTEMS:
		_registered_systems[sys_id] = {"system_id": sys_id, "canonical": true}
	for stim_id: String in CANONICAL_CHEMISTRY_STIMULI:
		_registered_stimuli[stim_id] = {"element": stim_id, "canonical": true}
	if initial_provider != null:
		var set_res: Dictionary = set_progression_provider(initial_provider)
		if not bool(set_res.get("ok", false)):
			_provider = PassthroughProgressionProvider.new()
	else:
		_provider = PassthroughProgressionProvider.new()


# ==============================================================================
# 1. BG3 Action-Economy Resource Slots & Pluggable Per-System Resource Pools
# ==============================================================================

## Build a mutable turn/combat action-economy state dictionary from caller-supplied
## slot capacities and open-ended per-system resource pools (zero hardcoded class tables).
func create_action_economy_state(
	slot_capacities: Dictionary = {},
	resource_pools: Dictionary = {}
) -> Dictionary:
	var action_caps: Dictionary = {
		ACTION: maxf(0.0, float(slot_capacities.get(ACTION, 1.0))),
		BONUS_ACTION: maxf(0.0, float(slot_capacities.get(BONUS_ACTION, 1.0))),
		REACTION: maxf(0.0, float(slot_capacities.get(REACTION, 1.0))),
		MOVEMENT_M: maxf(0.0, float(slot_capacities.get(MOVEMENT_M, 9.0))),
	}
	for extra_k: Variant in slot_capacities.keys():
		var slot_key: String = str(extra_k).strip_edges().to_lower()
		if not slot_key.is_empty() and not action_caps.has(slot_key):
			action_caps[slot_key] = maxf(0.0, float(slot_capacities[extra_k]))

	var action_cur: Dictionary = action_caps.duplicate(true)

	var pools_cur: Dictionary = {}
	var pools_max: Dictionary = {}
	var cooldowns_s: Dictionary = {}
	for pool_k: Variant in resource_pools.keys():
		var pool_id: String = str(pool_k).strip_edges().to_lower()
		if pool_id.is_empty():
			continue
		var raw_val: Variant = resource_pools[pool_k]
		if pool_id == POOL_COOLDOWN_S and raw_val is Dictionary:
			for cd_k: Variant in (raw_val as Dictionary).keys():
				cooldowns_s[str(cd_k)] = maxf(0.0, float((raw_val as Dictionary)[cd_k]))
		elif raw_val is Dictionary:
			# Supports tiered pools such as `spell_slots: {"1": 4, "2": 2}` or `{current, max}`
			var sub_d: Dictionary = raw_val as Dictionary
			if sub_d.has("current") or sub_d.has("max"):
				var mx: float = maxf(0.0, float(sub_d.get("max", sub_d.get("current", 0.0))))
				var cur: float = clampf(float(sub_d.get("current", mx)), 0.0, mx)
				pools_cur[pool_id] = cur
				pools_max[pool_id] = mx
			else:
				var tiered_cur: Dictionary = {}
				var tiered_max: Dictionary = {}
				for tier_k: Variant in sub_d.keys():
					var tv: float = maxf(0.0, float(sub_d[tier_k]))
					tiered_cur[str(tier_k)] = tv
					tiered_max[str(tier_k)] = tv
				pools_cur[pool_id] = tiered_cur
				pools_max[pool_id] = tiered_max
		else:
			var scalar_v: float = maxf(0.0, float(raw_val))
			pools_cur[pool_id] = scalar_v
			pools_max[pool_id] = scalar_v

	return {
		"schema_version": CONTRACT_SCHEMA_VERSION,
		"action_slots": action_cur,
		"action_capacities": action_caps,
		"resource_pools": pools_cur,
		"resource_capacities": pools_max,
		"cooldowns_s": cooldowns_s,
	}


## Validate whether `economy_state` can pay every BG3 action slot, resource pool,
## and cooldown gate in `cost_descriptor` without mutating `economy_state`.
func can_afford_cost(
	economy_state: Dictionary,
	cost_descriptor: Dictionary,
	skill_id: String = ""
) -> Dictionary:
	var missing: Array[Dictionary] = []
	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	var pools: Dictionary = economy_state.get("resource_pools", {}) as Dictionary
	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary

	var clean_skill: String = skill_id.strip_edges()
	if not clean_skill.is_empty():
		var rem_cd: float = float(cooldowns.get(clean_skill, 0.0))
		if rem_cd > 1e-4:
			missing.append({
				"kind": "cooldown",
				"resource": clean_skill,
				"remaining_s": snappedf(rem_cd, 0.001),
			})

	# Check BG3 action slots (either nested under `action_slots` or flat top-level keys)
	var req_slots: Dictionary = {}
	if cost_descriptor.get("action_slots", null) is Dictionary:
		req_slots = cost_descriptor["action_slots"] as Dictionary
	for slot_name: String in CANONICAL_ACTION_SLOTS:
		if cost_descriptor.has(slot_name):
			req_slots[slot_name] = float(cost_descriptor[slot_name])
	for s_key_v: Variant in req_slots.keys():
		var s_key: String = str(s_key_v).strip_edges().to_lower()
		var need: float = maxf(0.0, float(req_slots[s_key_v]))
		if need <= 0.0:
			continue
		var have: float = float(slots.get(s_key, 0.0))
		if have + 1e-5 < need:
			missing.append({
				"kind": "action_slot",
				"resource": s_key,
				"required": need,
				"available": have,
			})

	# Check pluggable resource pools (scalar or tiered dictionaries like `spell_slots`)
	var req_pools: Dictionary = {}
	if cost_descriptor.get("resource_pools", null) is Dictionary:
		req_pools = cost_descriptor["resource_pools"] as Dictionary
	for pool_name: String in STANDARD_RESOURCE_POOLS:
		if pool_name != POOL_COOLDOWN_S and cost_descriptor.has(pool_name):
			req_pools[pool_name] = cost_descriptor[pool_name]
	for p_key_v: Variant in req_pools.keys():
		var p_key: String = str(p_key_v).strip_edges().to_lower()
		var req_val: Variant = req_pools[p_key_v]
		if req_val is Dictionary:
			var have_map: Dictionary = pools.get(p_key, {}) as Dictionary if (pools.get(p_key, null) is Dictionary) else {}
			for tier_k: Variant in (req_val as Dictionary).keys():
				var tk: String = str(tier_k)
				var need_t: float = maxf(0.0, float((req_val as Dictionary)[tier_k]))
				if need_t <= 0.0:
					continue
				var have_t: float = float(have_map.get(tk, 0.0))
				if have_t + 1e-5 < need_t:
					missing.append({
						"kind": "resource_pool_tier",
						"resource": p_key,
						"tier": tk,
						"required": need_t,
						"available": have_t,
					})
		else:
			var need_p: float = maxf(0.0, float(req_val))
			if need_p <= 0.0:
				continue
			var have_p: float = float(pools.get(p_key, 0.0)) if not (pools.get(p_key, null) is Dictionary) else 0.0
			if have_p + 1e-5 < need_p:
				missing.append({
					"kind": "resource_pool",
					"resource": p_key,
					"required": need_p,
					"available": have_p,
				})

	return {
		"ok": missing.is_empty(),
		"missing": missing,
	}


## Atomically consume BG3 action slots, resource pools, and apply optional cooldown_s.
## Fails closed with zero mutation if any requirement cannot be paid.
func consume_cost(
	economy_state: Dictionary,
	cost_descriptor: Dictionary,
	skill_id: String = ""
) -> Dictionary:
	var check: Dictionary = can_afford_cost(economy_state, cost_descriptor, skill_id)
	if not bool(check.get("ok", false)):
		return {
			"ok": false,
			"reason": "insufficient_resources",
			"missing": check.get("missing", []),
		}

	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	var pools: Dictionary = economy_state.get("resource_pools", {}) as Dictionary
	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary

	var req_slots: Dictionary = {}
	if cost_descriptor.get("action_slots", null) is Dictionary:
		req_slots = (cost_descriptor["action_slots"] as Dictionary).duplicate()
	for slot_name: String in CANONICAL_ACTION_SLOTS:
		if cost_descriptor.has(slot_name):
			req_slots[slot_name] = float(cost_descriptor[slot_name])
	for s_key_v: Variant in req_slots.keys():
		var s_key: String = str(s_key_v).strip_edges().to_lower()
		var need: float = maxf(0.0, float(req_slots[s_key_v]))
		if need > 0.0:
			slots[s_key] = maxf(0.0, float(slots.get(s_key, 0.0)) - need)

	var req_pools: Dictionary = {}
	if cost_descriptor.get("resource_pools", null) is Dictionary:
		req_pools = (cost_descriptor["resource_pools"] as Dictionary).duplicate(true)
	for pool_name: String in STANDARD_RESOURCE_POOLS:
		if pool_name != POOL_COOLDOWN_S and cost_descriptor.has(pool_name):
			req_pools[pool_name] = cost_descriptor[pool_name]
	for p_key_v: Variant in req_pools.keys():
		var p_key: String = str(p_key_v).strip_edges().to_lower()
		var req_val: Variant = req_pools[p_key_v]
		if req_val is Dictionary:
			var have_map: Dictionary = pools.get(p_key, {}) as Dictionary
			for tier_k: Variant in (req_val as Dictionary).keys():
				var tk: String = str(tier_k)
				var need_t: float = maxf(0.0, float((req_val as Dictionary)[tier_k]))
				if need_t > 0.0:
					have_map[tk] = maxf(0.0, float(have_map.get(tk, 0.0)) - need_t)
			pools[p_key] = have_map
		else:
			var need_p: float = maxf(0.0, float(req_val))
			if need_p > 0.0:
				pools[p_key] = maxf(0.0, float(pools.get(p_key, 0.0)) - need_p)

	var cd_val: float = maxf(0.0, float(cost_descriptor.get(POOL_COOLDOWN_S, 0.0)))
	var clean_skill: String = skill_id.strip_edges()
	if cd_val > 0.0 and not clean_skill.is_empty():
		cooldowns[clean_skill] = cd_val

	economy_state["action_slots"] = slots
	economy_state["resource_pools"] = pools
	economy_state["cooldowns_s"] = cooldowns
	return {
		"ok": true,
		"skill_id": clean_skill,
		"action_slots": slots.duplicate(true),
		"resource_pools": pools.duplicate(true),
		"cooldowns_s": cooldowns.duplicate(true),
	}


## Refresh per-turn BG3 action slots from `action_capacities` (or optional override)
## and decrement active skill cooldowns by `delta_s`.
func reset_turn_resources(
	economy_state: Dictionary,
	turn_capacities: Dictionary = {},
	delta_s: float = 0.0
) -> Dictionary:
	var caps: Dictionary = economy_state.get("action_capacities", {}) as Dictionary
	var slots: Dictionary = economy_state.get("action_slots", {}) as Dictionary
	for k_v: Variant in caps.keys():
		var k: String = str(k_v)
		slots[k] = maxf(0.0, float(turn_capacities.get(k, caps[k_v])))
	for ov_v: Variant in turn_capacities.keys():
		var ok: String = str(ov_v).strip_edges().to_lower()
		if not ok.is_empty():
			var val: float = maxf(0.0, float(turn_capacities[ov_v]))
			slots[ok] = val
			caps[ok] = val

	var cooldowns: Dictionary = economy_state.get("cooldowns_s", {}) as Dictionary
	var step_s: float = maxf(0.0, delta_s)
	if step_s > 0.0:
		var expired: Array[String] = []
		for sid_v: Variant in cooldowns.keys():
			var sid: String = str(sid_v)
			var next_cd: float = maxf(0.0, float(cooldowns[sid_v]) - step_s)
			if next_cd <= 1e-4:
				expired.append(sid)
			else:
				cooldowns[sid] = next_cd
		for exp_id: String in expired:
			cooldowns.erase(exp_id)

	economy_state["action_slots"] = slots
	economy_state["action_capacities"] = caps
	economy_state["cooldowns_s"] = cooldowns
	return economy_state


# ==============================================================================
# 2. Multi-System Skill Registry Interface
# ==============================================================================

## Open extension point: register an additional skill system alongside the 6 canonical systems.
func register_skill_system(system_id: String, metadata: Dictionary = {}) -> Dictionary:
	var clean_id: String = system_id.strip_edges().to_lower()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_system_id"}
	var entry: Dictionary = metadata.duplicate(true)
	entry["system_id"] = clean_id
	entry["canonical"] = CANONICAL_SKILL_SYSTEMS.has(clean_id)
	_registered_systems[clean_id] = entry
	return {"ok": true, "system_id": clean_id}


func list_skill_systems() -> Array[String]:
	var out: Array[String] = []
	for k_v: Variant in _registered_systems.keys():
		out.append(str(k_v))
	out.sort()
	return out


## Open extension point: register an additional elemental chemistry stimulus token.
func register_chemistry_stimulus(element_id: String, metadata: Dictionary = {}) -> Dictionary:
	var clean_id: String = element_id.strip_edges().to_lower()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_element_id"}
	var entry: Dictionary = metadata.duplicate(true)
	entry["element"] = clean_id
	entry["canonical"] = CANONICAL_CHEMISTRY_STIMULI.has(clean_id)
	_registered_stimuli[clean_id] = entry
	return {"ok": true, "element": clean_id}


## Register a skill from any registered system (`dnd_spell`, `martial_art`, `elemental_art`,
## `aura_passive`, `profession_art`, `racial_trait`, or custom systems) with unified tags,
## casting cost descriptors, and elemental chemistry stimulus hooks.
func register_skill(skill_descriptor: Dictionary) -> Dictionary:
	var skill_id: String = str(skill_descriptor.get("skill_id", skill_descriptor.get("id", ""))).strip_edges()
	if skill_id.is_empty():
		return {"ok": false, "reason": "missing_skill_id"}

	var system_id: String = str(skill_descriptor.get("system_id", "")).strip_edges().to_lower()
	if system_id.is_empty() or not _registered_systems.has(system_id):
		return {"ok": false, "reason": "unregistered_skill_system", "system_id": system_id}

	var norm_tags: Array[String] = []
	var seen_tags: Dictionary = {}
	var raw_tags: Variant = skill_descriptor.get("tags", [])
	if raw_tags is Array:
		for t_v: Variant in (raw_tags as Array):
			var tok: String = str(t_v).strip_edges().to_lower()
			if not tok.is_empty() and not seen_tags.has(tok):
				seen_tags[tok] = true
				norm_tags.append(tok)
	norm_tags.sort()

	var casting_cost: Dictionary = {}
	if skill_descriptor.get("casting_cost", null) is Dictionary:
		casting_cost = (skill_descriptor["casting_cost"] as Dictionary).duplicate(true)

	var chem_hook: Dictionary = {}
	var raw_chem: Variant = skill_descriptor.get("chemistry_stimulus", null)
	if raw_chem is String:
		var elem_str: String = (raw_chem as String).strip_edges().to_lower()
		if not elem_str.is_empty():
			chem_hook = {"element": elem_str}
	elif raw_chem is Dictionary:
		chem_hook = (raw_chem as Dictionary).duplicate(true)
	if not chem_hook.is_empty():
		var elem: String = str(chem_hook.get("element", "")).strip_edges().to_lower()
		if elem.is_empty() or not _registered_stimuli.has(elem):
			return {"ok": false, "reason": "unsupported_chemistry_stimulus", "element": elem}
		chem_hook["element"] = elem
		if not chem_hook.has("intensity_01"):
			chem_hook["intensity_01"] = 1.0

	var slot_reqs: Dictionary = {}
	if skill_descriptor.get("slot_requirements", null) is Dictionary:
		slot_reqs = (skill_descriptor["slot_requirements"] as Dictionary).duplicate(true)

	var record: Dictionary = {
		"skill_id": skill_id,
		"system_id": system_id,
		"display_key": str(skill_descriptor.get("display_key", skill_id)),
		"tags": norm_tags,
		"casting_cost": casting_cost,
		"chemistry_stimulus": chem_hook,
		"slot_requirements": slot_reqs,
		"metadata": (skill_descriptor.get("metadata", {}) as Dictionary).duplicate(true) if (skill_descriptor.get("metadata", null) is Dictionary) else {},
	}
	_skills_by_id[skill_id] = record
	return {"ok": true, "skill_id": skill_id, "system_id": system_id}


func unregister_skill(skill_id: String) -> bool:
	var clean_id: String = skill_id.strip_edges()
	if not _skills_by_id.has(clean_id):
		return false
	_skills_by_id.erase(clean_id)
	return true


func get_skill(skill_id: String) -> Dictionary:
	var clean_id: String = skill_id.strip_edges()
	if not _skills_by_id.has(clean_id):
		return {}
	return (_skills_by_id[clean_id] as Dictionary).duplicate(true)


func list_skills(filters: Dictionary = {}) -> Array[Dictionary]:
	var filter_sys: String = str(filters.get("system_id", "")).strip_edges().to_lower()
	var filter_tag: String = str(filters.get("tag", "")).strip_edges().to_lower()
	var filter_elem: String = str(filters.get("chemistry_element", "")).strip_edges().to_lower()

	var keys: Array = _skills_by_id.keys()
	keys.sort()
	var out: Array[Dictionary] = []
	for k_v: Variant in keys:
		var rec: Dictionary = _skills_by_id[k_v] as Dictionary
		if not filter_sys.is_empty() and str(rec.get("system_id", "")) != filter_sys:
			continue
		if not filter_tag.is_empty() and not (rec.get("tags", []) as Array).has(filter_tag):
			continue
		if not filter_elem.is_empty():
			var chem: Dictionary = rec.get("chemistry_stimulus", {}) as Dictionary
			if str(chem.get("element", "")) != filter_elem:
				continue
		out.append(rec.duplicate(true))
	return out


func resolve_skill_chemistry_hook(skill_id: String) -> Dictionary:
	var rec: Dictionary = get_skill(skill_id)
	if rec.is_empty():
		return {"ok": false, "reason": "unknown_skill", "skill_id": skill_id}
	var hook: Dictionary = (rec.get("chemistry_stimulus", {}) as Dictionary).duplicate(true)
	return {
		"ok": true,
		"skill_id": str(rec["skill_id"]),
		"system_id": str(rec["system_id"]),
		"has_stimulus": not hook.is_empty(),
		"chemistry_stimulus": hook,
	}


## Validate unlock eligibility via the active ProgressionProvider and check resource affordability.
func evaluate_skill_activation(
	actor_state: Dictionary,
	skill_id: String,
	economy_state: Dictionary,
	commit_spend: bool = false
) -> Dictionary:
	var rec: Dictionary = get_skill(skill_id)
	if rec.is_empty():
		return {"ok": false, "reason": "unknown_skill", "skill_id": skill_id}

	var unlock_res: Dictionary = resolve_unlocked_slots(actor_state)
	var unlocked_ids: Array = unlock_res.get("unlocked_skill_ids", []) as Array
	if not bool(unlock_res.get("unbounded_slot_policy", false)) and not unlocked_ids.has(str(rec["skill_id"])):
		return {
			"ok": false,
			"reason": "skill_not_unlocked",
			"skill_id": str(rec["skill_id"]),
			"unlock_resolution": unlock_res,
		}

	var cost_desc: Dictionary = rec.get("casting_cost", {}) as Dictionary
	var cost_res: Dictionary = consume_cost(economy_state, cost_desc, str(rec["skill_id"])) if commit_spend else can_afford_cost(economy_state, cost_desc, str(rec["skill_id"]))
	if not bool(cost_res.get("ok", false)):
		return {
			"ok": false,
			"reason": str(cost_res.get("reason", "insufficient_resources")),
			"skill_id": str(rec["skill_id"]),
			"cost_check": cost_res,
		}

	return {
		"ok": true,
		"committed": commit_spend,
		"skill_id": str(rec["skill_id"]),
		"system_id": str(rec["system_id"]),
		"chemistry_stimulus": (rec.get("chemistry_stimulus", {}) as Dictionary).duplicate(true),
		"cost_result": cost_res,
		"provider_id": get_provider_id(),
	}


# ==============================================================================
# 3. Pluggable XP / Level / Attribute Provider Interface
# ==============================================================================

func set_progression_provider(provider: Object) -> Dictionary:
	if provider == null:
		return {"ok": false, "reason": "null_provider"}
	for req_method: String in ["evaluate_xp_award", "resolve_level_for_xp", "resolve_unlocked_slots"]:
		if not provider.has_method(req_method):
			return {
				"ok": false,
				"reason": "missing_provider_method",
				"method": req_method,
			}
	_provider = provider
	return {
		"ok": true,
		"provider_id": get_provider_id(),
	}


func get_progression_provider() -> Object:
	return _provider


func get_provider_id() -> String:
	if _provider != null and _provider.has_method("get_provider_id"):
		return str(_provider.call("get_provider_id"))
	return "unknown_provider"


func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
	if _provider == null or not _provider.has_method("evaluate_xp_award"):
		return {"ok": false, "reason": "provider_unavailable"}
	var res: Variant = _provider.call("evaluate_xp_award", actor_state, event_descriptor)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_level_for_xp(total_xp: float, actor_state: Dictionary = {}) -> Dictionary:
	if _provider == null or not _provider.has_method("resolve_level_for_xp"):
		return {"ok": false, "reason": "provider_unavailable"}
	var res: Variant = _provider.call("resolve_level_for_xp", total_xp, actor_state)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_unlocked_slots(actor_state: Dictionary) -> Dictionary:
	if _provider == null or not _provider.has_method("resolve_unlocked_slots"):
		return {"ok": false, "reason": "provider_unavailable"}
	var res: Variant = _provider.call("resolve_unlocked_slots", actor_state, _skills_by_id)
	return (res as Dictionary).duplicate(true) if res is Dictionary else {"ok": false, "reason": "invalid_provider_reply"}


func resolve_attribute_modifiers(actor_state: Dictionary) -> Dictionary:
	if _provider != null and _provider.has_method("resolve_attribute_modifiers"):
		var res: Variant = _provider.call("resolve_attribute_modifiers", actor_state)
		if res is Dictionary:
			return (res as Dictionary).duplicate(true)
	return {"ok": true, "provider_id": get_provider_id(), "modifiers": {}}


# ==============================================================================
# 4. Deterministic Contract Summary & Diagnostics
# ==============================================================================

func get_contract_summary() -> Dictionary:
	var counts_by_system: Dictionary = {}
	for sys_id: String in list_skill_systems():
		counts_by_system[sys_id] = 0
	for rec_v: Variant in _skills_by_id.values():
		if rec_v is Dictionary:
			var sid: String = str((rec_v as Dictionary).get("system_id", ""))
			counts_by_system[sid] = int(counts_by_system.get(sid, 0)) + 1
	var is_ph: bool = bool(_provider.call("is_placeholder")) if (_provider != null and _provider.has_method("is_placeholder")) else false
	return {
		"schema_version": CONTRACT_SCHEMA_VERSION,
		"provider_id": get_provider_id(),
		"is_placeholder_provider": is_ph,
		"canonical_action_slots": CANONICAL_ACTION_SLOTS.duplicate(),
		"standard_resource_pools": STANDARD_RESOURCE_POOLS.duplicate(),
		"registered_systems": list_skill_systems(),
		"registered_stimuli": _registered_stimuli.keys(),
		"total_registered_skills": _skills_by_id.size(),
		"skills_by_system": counts_by_system,
	}
