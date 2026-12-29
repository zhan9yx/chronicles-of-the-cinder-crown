class_name SeedTerracePlan
extends RefCounted

## Pure terrace band and density-infill planner (WP-0 frozen contract).
## Hosts: `V5CapitalMasterplanHydrator` / live capital streaming (capitals)
## and `SeedRegionalStream` (villages).


static func bands_from_settlement(terrace_json: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if terrace_json.strip_edges().is_empty():
		return out
	var parsed: Variant = JSON.parse_string(terrace_json)
	if not (parsed is Dictionary):
		return out
	var root: Dictionary = parsed as Dictionary
	var terracing: Variant = root.get("terracing", root)
	if terracing is Dictionary:
		var bands_v: Variant = (terracing as Dictionary).get("bands", (terracing as Dictionary).get("pads", []))
		if bands_v is Array:
			for item: Variant in (bands_v as Array):
				if item is Dictionary:
					out.append((item as Dictionary).duplicate(true))
	return out


static func bands_from_masterplan(plan: Dictionary, district: StringName) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if plan.is_empty():
		return out
	var target_district: String = String(district).strip_edges().to_lower()
	var districts_v: Variant = plan.get("districts", plan.get("terraces", []))
	if districts_v is Array:
		for item: Variant in (districts_v as Array):
			if not (item is Dictionary):
				continue
			var d: Dictionary = item as Dictionary
			var d_id: String = str(d.get("id", d.get("district_id", ""))).strip_edges().to_lower()
			if target_district.is_empty() or d_id == target_district:
				out.append({
					"y": float(d.get("elevation_m", d.get("y", 0.0))),
					"polygon": d.get("polygon", PackedVector2Array()),
					"riser_m": float(d.get("riser_m", 0.0)),
					"edge": str(d.get("edge", "retaining")),
					"access": str(d.get("access", "stairs")),
					"district_id": d_id,
				})
	return out


static func infill(
	bands: Array,
	occupied: Array,
	resident_ids: PackedStringArray,
	max_new_batches: int,
	seed: int
) -> Array[Dictionary]:
	var _unused_bands: int = bands.size()
	var _unused_occ: int = occupied.size()
	var _unused_res: int = resident_ids.size()
	var _unused_max: int = max_new_batches
	var _unused_seed: int = seed
	return []
