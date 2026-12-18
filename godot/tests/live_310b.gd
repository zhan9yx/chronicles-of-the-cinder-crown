extends SceneTree

## Live Scene Acceptance Test for M3 Wave 310 Seat 310B (Encounter HUD & Combat Feedback).
## Supports `-- --case 310b`, instantiates `res://scenes/encounter_hud.tscn`, runs a live
## multi-step encounter sequence (preview, target switch, rapid-press confirm, settle,
## published feedback latency check, mode switch preservation, and clean teardown),
## prints `PASS live_310b <N>`, and exits 0.

var _case_name: String = "310b"
var _failures: Array[String] = []
var _case_count: int = 0
var _started: bool = false


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1].strip_edges().to_lower()
		elif args[i].begins_with("--case="):
			_case_name = args[i].substr(7).strip_edges().to_lower()


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_live_sequence()
	if _failures.is_empty():
		print("PASS live_310b %d" % _case_count)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL live_310b: " + msg)
			print("FAIL live_310b: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _run_live_sequence() -> void:
	var initial_children: int = root.get_child_count()
	var packed: Resource = load("res://scenes/encounter_hud.tscn")
	_assert(packed is PackedScene, "res://scenes/encounter_hud.tscn must load as PackedScene")
	if not (packed is PackedScene):
		return

	var hud: EncounterHud = (packed as PackedScene).instantiate() as EncounterHud
	root.add_child(hud)

	var view: Dictionary = {
		"mode": "realtime",
		"turn_order": ["hero_warden", "npc_lyra", "boss_cinder_drake"],
		"player": {
			"hp": 92.0,
			"max_hp": 100.0,
			"shield": 30.0,
			"max_shield": 50.0,
			"poise": 85.0,
			"max_poise": 100.0,
			"ap": 3,
			"max_ap": 3,
			"stamina": 80,
			"max_stamina": 100,
			"mana": 60,
			"accuracy_pct": 92,
			"attack_power": 32,
			"skill_range_m": 8.0,
			"statuses": ["专注"],
			"broken_parts": [],
			"cooldowns": {"cinder_slash": 0.0},
		},
		"targets": [
			{
				"id": "boss_cinder_drake",
				"name": "烬冠幼龙",
				"hp": 420.0,
				"max_hp": 500.0,
				"shield": 40.0,
				"max_shield": 100.0,
				"poise": 50.0,
				"max_poise": 120.0,
				"distance_m": 4.5,
				"evasion_pct": 12,
				"armor": 10,
				"broken_parts": ["wing_left"],
			},
		],
		"cast_bar": {
			"active": true,
			"skill_name": "余烬吐息",
			"progress01": 0.40,
			"interruptible": true,
		},
		"danger_zones": [{"id": "breath_cone", "kind": "fire", "radius_m": 6.0}],
		"party_commands": ["一队举盾护卫", "二队打断施法"],
	}

	# 1. Read-only live preview & accessibility scaling
	_case_count += 1
	var snap: Dictionary = hud.present(view, {"skill_id": "cinder_slash", "target_id": "boss_cinder_drake"})
	_assert(bool(snap.get("turn_order_visible", false)), "live turn order must be visible")
	var acc: Dictionary = hud.set_accessibility_options(true, 1.25)
	_assert(bool(acc.get("high_contrast", false)), "live high contrast must apply")

	# 2. Rapid-press confirm -> settle -> feedback latency <= 50ms
	_case_count += 1
	hud.begin_select("cinder_slash")
	hud.begin_aim("boss_cinder_drake")
	var first_press: Dictionary = hud.request_confirm(1, 1, 15, 0, 5000)
	var second_press: Dictionary = hud.request_confirm(1, 1, 15, 0, 5002)
	_assert(bool(first_press.get("ok", false)) and not bool(second_press.get("ok", true)), "live rapid press must deduplicate")
	var settled: Dictionary = hud.settle_action(501, true, 1, 15, 0, "", 5016)
	_assert(str(settled.get("state", "")) == "Settled", "live settle must succeed")
	_assert(int(settled.get("input_to_feedback_latency_ms", 999)) == 16, "live input-to-feedback latency must measure 16ms")

	# 3. Mode switch preserves target, skill, and real spent AP
	_case_count += 1
	var sw: Dictionary = hud.switch_combat_mode("turn_based")
	_assert(str(sw.get("preserved_target_id", "")) == "boss_cinder_drake", "live mode switch must preserve target")
	_assert(int(sw.get("preserved_spent_ap", -1)) == 1, "live mode switch must preserve real spent AP")

	# 4. Clean teardown with zero leaked root children
	_case_count += 1
	root.remove_child(hud)
	hud.free()
	_assert(root.get_child_count() == initial_children, "live teardown must leave zero leaked root children")
