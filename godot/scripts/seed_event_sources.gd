extends RefCounted

## Optional world systems have different lifetimes. Rebinding replaces all
## subscriptions and never creates a subsystem just to show its history.
signal received(message: String, category: String)

var world: Node
var _subscriptions: Array[Dictionary] = []
var _profiles: Dictionary = {}


func bind_sources(root: Node) -> void:
	for binding: Dictionary in _subscriptions:
		var source: Signal = binding.source
		if is_instance_valid(source.get_object()) and source.is_connected(binding.callback):
			source.disconnect(binding.callback)
	_subscriptions.clear()
	_profiles = {}
	world = root
	if not is_instance_valid(world):
		return
	_listen(world, &"quality_tier_changed", _on_quality)
	_listen(world, &"visual_style_preset_changed", _on_style)
	var director := world.get_node_or_null("SeedSocietyDialogueDirector")
	if director != null and director.get_script() is Script:
		_profiles = director.get_script().get_script_constant_map().get("NPC_PROFILES", {})
	_listen(director, &"dialogue_opened", _on_dialogue)
	_listen(world.get_node_or_null("SeedSubsystemHub/SeedLivingSocietyV2"), &"npc_interacted", _on_interaction)
	_listen(world.get_node_or_null("SeedSubsystemHub/SeedRpgProgressionV2"), &"skill_executed", _on_skill)
	var combat := world.get_node_or_null("SeedCombatEcologyLoop")
	_listen(combat, &"combat_hit_resolved", _on_hit)
	_listen(combat, &"loot_dropped", _on_loot)


func _listen(node: Node, event: StringName, callback: Callable) -> void:
	if not is_instance_valid(node) or not node.has_signal(event):
		return
	var source := Signal(node, event)
	source.connect(callback)
	_subscriptions.append({"source": source, "callback": callback})


func _on_quality(tier: String) -> void:
	received.emit("画质已切换为 %s。" % tier, "system")


func _on_style(code: String, info: Dictionary) -> void:
	received.emit("画面风格已切换为 %s。" % info.get("name_zh", code), "system")


func _on_dialogue(npc_id: String, _shift: String) -> void:
	var profile: Dictionary = _profiles.get(npc_id, {})
	received.emit("与%s交谈。" % profile.get("name_zh", npc_id), "dialogue")


func _on_interaction(npc_id: String, dialogue: Dictionary) -> void:
	var line := str(dialogue.get("line_zh", "")).strip_edges()
	if not line.is_empty():
		received.emit("%s说「%s」" % [dialogue.get("speaker_zh", npc_id), line], "dialogue")


func _on_skill(result: Dictionary) -> void:
	if result.get("ok", false):
		received.emit("技能造成 %d 点伤害，目标剩余生命 %d。" % [result.damage, result.target_hp], "action")


func _on_hit(report: Dictionary) -> void:
	for hit: Dictionary in report.get("hits", []):
		var target := str(hit.get("name_zh", "目标"))
		var result := "，已击败" if hit.get("defeated", false) else ""
		received.emit("命中%s，造成 %.1f 点伤害%s。" % [target, hit.get("damage", 0.0), result], "action")


func _on_loot(_creature_id: String, items: Dictionary, gold: int, xp: int) -> void:
	received.emit("战利品  %d 种物品、%d 铜币、%d 经验。" % [items.size(), gold, xp], "action")
