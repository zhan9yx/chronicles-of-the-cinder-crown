extends RefCounted

const Targets = preload("res://data/asset_id_aliases_v1.gd")


static func resolve_canonical_asset_id(id: String) -> String:
	var resolved: String = id
	for _hop: int in range(Targets.TARGETS.size() + 1):
		if not Targets.TARGETS.has(resolved):
			return resolved
		resolved = Targets.TARGETS[resolved]
	push_error("Cyclic asset ID alias: %s" % id)
	return id
