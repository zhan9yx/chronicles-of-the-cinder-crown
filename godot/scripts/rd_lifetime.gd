class_name RdLifetime
extends RefCounted

## Render-thread dependency-reverse-order lifetime manager for project-owned
## RenderingDevice RIDs. Strictly separates project-owned resources from
## engine-borrowed views (e.g. RenderSceneBuffersRD color/depth layers).

const CATEGORY_PIPELINE: String = "pipeline"
const CATEGORY_UNIFORM_SET: String = "uniform_set"
const CATEGORY_SHADER: String = "shader"
const CATEGORY_SAMPLER: String = "sampler"
const CATEGORY_TEXTURE: String = "texture"
const CATEGORY_BUFFER: String = "buffer"

## Strict dependency-reverse-order release sequence:
## pipeline -> uniform_set -> shader -> sampler -> texture -> buffer
const RELEASE_ORDER: Array[String] = [
	CATEGORY_PIPELINE,
	CATEGORY_UNIFORM_SET,
	CATEGORY_SHADER,
	CATEGORY_SAMPLER,
	CATEGORY_TEXTURE,
	CATEGORY_BUFFER,
]

var _current_epoch: int = 0
var _generations: Dictionary = {}
var _owned_rid_index: Dictionary = {}
var _borrowed_rids: Dictionary = {}
var _allocated_total: int = 0
var _freed_total: int = 0
var _allocated_by_category: Dictionary = {}
var _freed_by_category: Dictionary = {}


func _init() -> void:
	for cat: String in RELEASE_ORDER:
		_allocated_by_category[cat] = 0
		_freed_by_category[cat] = 0


static func _free_ordered_rids_static(rd_ref: RenderingDevice, rids: Array[RID]) -> void:
	if rd_ref == null:
		return
	for rid: RID in rids:
		if rid.is_valid():
			rd_ref.free_rid(rid)


static func _free_ordered_entries_static(rd_ref: RenderingDevice, entries: Array) -> void:
	if rd_ref == null:
		return
	for item: Variant in entries:
		if not (item is Array):
			continue
		var pair: Array = item as Array
		if pair.size() < 2:
			continue
		var cat: String = str(pair[0])
		var rid: RID = pair[1] as RID
		if not rid.is_valid():
			continue
		if cat == CATEGORY_UNIFORM_SET:
			if rd_ref.uniform_set_is_valid(rid):
				rd_ref.free_rid(rid)
		elif cat == CATEGORY_PIPELINE:
			if rd_ref.compute_pipeline_is_valid(rid):
				rd_ref.free_rid(rid)
		elif cat == CATEGORY_TEXTURE:
			if rd_ref.texture_is_valid(rid):
				rd_ref.free_rid(rid)
		else:
			rd_ref.free_rid(rid)


func acquire_epoch() -> int:
	_current_epoch += 1
	return _current_epoch


func get_current_epoch() -> int:
	return _current_epoch


func register_borrowed_rid(rid: RID) -> void:
	if not rid.is_valid():
		return
	var rid_id: int = rid.get_id()
	_borrowed_rids[rid_id] = true


func is_borrowed_rid(rid: RID) -> bool:
	if not rid.is_valid():
		return false
	return _borrowed_rids.has(rid.get_id())


func clear_borrowed_rids() -> void:
	_borrowed_rids.clear()


func track_rid(category: String, rid: RID, generation: int) -> bool:
	if not RELEASE_ORDER.has(category):
		push_error("RdLifetime: Unknown RID category: " + category)
		return false
	if not rid.is_valid():
		return false
	var rid_id: int = rid.get_id()
	if _borrowed_rids.has(rid_id):
		return false
	if _owned_rid_index.has(rid_id):
		return false

	var gen_bucket: Dictionary = _ensure_generation_bucket(generation)
	var cat_list: Array = gen_bucket[category] as Array
	cat_list.append(rid)
	_owned_rid_index[rid_id] = {
		"category": category,
		"generation": generation,
	}
	_allocated_total += 1
	_allocated_by_category[category] = int(_allocated_by_category.get(category, 0)) + 1
	return true


func untrack_rid(rid: RID) -> bool:
	if not rid.is_valid():
		return false
	var rid_id: int = rid.get_id()
	if not _owned_rid_index.has(rid_id):
		return false
	var meta: Dictionary = _owned_rid_index[rid_id] as Dictionary
	var gen: int = int(meta.get("generation", -1))
	var cat: String = str(meta.get("category", ""))
	_owned_rid_index.erase(rid_id)
	if _generations.has(gen):
		var gen_bucket: Dictionary = _generations[gen] as Dictionary
		if gen_bucket.has(cat):
			var cat_list: Array = gen_bucket[cat] as Array
			var filtered: Array = []
			for item: Variant in cat_list:
				var item_rid: RID = item as RID
				if item_rid.get_id() != rid_id:
					filtered.append(item_rid)
			gen_bucket[cat] = filtered
	return true


func retire(rd: RenderingDevice, generation: int) -> Dictionary:
	var extracted: Dictionary = _extract_for_retire(generation)
	var ordered_entries: Array = extracted["ordered_entries"] as Array
	var rd_available: bool = rd != null
	if rd_available and not ordered_entries.is_empty():
		_free_ordered_entries_static(rd, ordered_entries)
	return {
		"generation": generation,
		"freed_total": int(extracted["freed_total"]),
		"freed_by_category": extracted["freed_by_category"] as Dictionary,
		"release_order": extracted["release_order"] as Array[String],
		"skipped_invalid": int(extracted["skipped_invalid"]),
		"skipped_borrowed": int(extracted["skipped_borrowed"]),
		"rd_available": rd_available,
		"scheduled_on_render_thread": false,
	}


func retire_on_render_thread(rd: RenderingDevice, generation: int) -> Dictionary:
	var extracted: Dictionary = _extract_for_retire(generation)
	var ordered_entries: Array = extracted["ordered_entries"] as Array
	var rd_available: bool = rd != null
	var scheduled: bool = false
	if rd_available and not ordered_entries.is_empty():
		RenderingServer.call_on_render_thread(_free_ordered_entries_static.bind(rd, ordered_entries))
		scheduled = true
	return {
		"generation": generation,
		"freed_total": int(extracted["freed_total"]),
		"freed_by_category": extracted["freed_by_category"] as Dictionary,
		"release_order": extracted["release_order"] as Array[String],
		"skipped_invalid": int(extracted["skipped_invalid"]),
		"skipped_borrowed": int(extracted["skipped_borrowed"]),
		"rd_available": rd_available,
		"scheduled_on_render_thread": scheduled,
	}


func retire_all(rd: RenderingDevice) -> Dictionary:
	return retire(rd, -1)


func extract_all_ordered_rids() -> Array[RID]:
	var extracted: Dictionary = _extract_for_retire(-1)
	return extracted["ordered_rids"] as Array[RID]


func extract_all_ordered_entries() -> Array:
	var extracted: Dictionary = _extract_for_retire(-1)
	return extracted["ordered_entries"] as Array


func has_generation(generation: int) -> bool:
	return _generations.has(generation)


func get_generation_counts(generation: int) -> Dictionary:
	var counts: Dictionary = _make_zero_category_counts()
	var total: int = 0
	if _generations.has(generation):
		var gen_bucket: Dictionary = _generations[generation] as Dictionary
		for cat: String in RELEASE_ORDER:
			var cat_list: Array = gen_bucket.get(cat, []) as Array
			var c: int = cat_list.size()
			counts[cat] = c
			total += c
	counts["total"] = total
	return counts


func get_active_counts() -> Dictionary:
	var counts: Dictionary = _make_zero_category_counts()
	var total: int = 0
	for gen_key: Variant in _generations.keys():
		var gen_bucket: Dictionary = _generations[gen_key] as Dictionary
		for cat: String in RELEASE_ORDER:
			var cat_list: Array = gen_bucket.get(cat, []) as Array
			var c: int = cat_list.size()
			counts[cat] = int(counts[cat]) + c
			total += c
	counts["total"] = total
	counts["generations"] = _generations.size()
	counts["allocated_total"] = _allocated_total
	counts["freed_total"] = _freed_total
	counts["borrowed_tracked"] = _borrowed_rids.size()
	return counts


func _ensure_generation_bucket(generation: int) -> Dictionary:
	if _generations.has(generation):
		return _generations[generation] as Dictionary
	var bucket: Dictionary = {}
	for cat: String in RELEASE_ORDER:
		var empty_list: Array = []
		bucket[cat] = empty_list
	_generations[generation] = bucket
	return bucket


func _make_zero_category_counts() -> Dictionary:
	var out: Dictionary = {}
	for cat: String in RELEASE_ORDER:
		out[cat] = 0
	return out


func _extract_for_retire(generation: int) -> Dictionary:
	var target_gens: Array[int] = []
	if generation < 0:
		for gen_key: Variant in _generations.keys():
			target_gens.append(int(gen_key))
		target_gens.sort()
		target_gens.reverse()
	elif _generations.has(generation):
		target_gens.append(generation)

	var ordered_rids: Array[RID] = []
	var ordered_entries: Array = []
	var freed_by_cat: Dictionary = _make_zero_category_counts()
	var release_order_used: Array[String] = []
	var freed_total: int = 0
	var skipped_invalid: int = 0
	var skipped_borrowed: int = 0

	for cat: String in RELEASE_ORDER:
		var cat_freed: int = 0
		for gen: int in target_gens:
			var gen_bucket: Dictionary = _generations[gen] as Dictionary
			var cat_list: Array = gen_bucket.get(cat, []) as Array
			for item: Variant in cat_list:
				var rid: RID = item as RID
				if not rid.is_valid():
					skipped_invalid += 1
					continue
				var rid_id: int = rid.get_id()
				_owned_rid_index.erase(rid_id)
				if _borrowed_rids.has(rid_id):
					skipped_borrowed += 1
					continue
				ordered_rids.append(rid)
				ordered_entries.append([cat, rid])
				cat_freed += 1
				freed_total += 1
		if cat_freed > 0:
			freed_by_cat[cat] = cat_freed
			release_order_used.append(cat)
			_freed_by_category[cat] = int(_freed_by_category.get(cat, 0)) + cat_freed

	for gen: int in target_gens:
		_generations.erase(gen)

	_freed_total += freed_total

	return {
		"ordered_rids": ordered_rids,
		"ordered_entries": ordered_entries,
		"freed_total": freed_total,
		"freed_by_category": freed_by_cat,
		"release_order": release_order_used,
		"skipped_invalid": skipped_invalid,
		"skipped_borrowed": skipped_borrowed,
	}
