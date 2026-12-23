extends SceneTree
## Tests the shipping atlas helper. A key-only transport probe cannot sign an icon delivery.

const Atlas = preload("res://scripts/atlas_icon_helper.gd")
const REGISTRY := "res://data/full_catalog_registry.json"


func _initialize() -> void:
	call_deferred("_run")


func _fail(reason: String) -> void:
	Atlas.clear_cache()
	push_error("Icon drop-in: " + reason)
	quit(1)


func _tile_digest(texture: AtlasTexture) -> String:
	var image: Image = texture.get_image()
	if image == null or image.is_empty() or image.get_size() != Vector2i(texture.region.size):
		return ""
	image.convert(Image.FORMAT_RGBA8)
	var bytes: PackedByteArray = image.get_data()
	# Godot may extend neighboring RGB into fully transparent texels at import.
	for offset: int in range(0, bytes.size(), 4):
		if bytes[offset + 3] == 0:
			bytes[offset] = 0
			bytes[offset + 1] = 0
			bytes[offset + 2] = 0
	var hash := HashingContext.new()
	hash.start(HashingContext.HASH_SHA256)
	hash.update(bytes)
	return hash.finish().hex_encode()


func _run() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	if DisplayServer.get_name().to_lower() != "headless" or args.size() != 4 or args[0] not in ["--probe", "--entry"] or args[2] != "--out":
		_fail("Use --headless and --probe <resourceKey> or --entry <receipt.json>, then --out <result.json>")
		return
	var probe: bool = args[0] == "--probe"
	var key: String = args[1]
	var source_id: String = ""
	var receipt_hash: String = ""
	if not probe:
		if not FileAccess.file_exists(args[1]):
			_fail("Missing reviewed icon receipt")
			return
		var row: Variant = JSON.parse_string(FileAccess.get_file_as_string(args[1]))
		if not (row is Dictionary) or row.get("category") != "ui_icon":
			_fail("Expected a ui_icon receipt")
			return
		key = str(row.get("resourceKey", ""))
		source_id = str(row.get("sourceEntryId", ""))
		receipt_hash = FileAccess.get_sha256(args[1])
		var catalog: Variant = JSON.parse_string(FileAccess.get_file_as_string(REGISTRY))
		var matches: int = 0
		if catalog is Dictionary:
			for item: Dictionary in catalog.get("entries", []):
				if item.get("id") == source_id:
					matches += 1
		if source_id.is_empty() or row.get("id") != source_id or matches != 1:
			_fail("Expected an exact catalog source entry")
			return

	var manifest: Variant = JSON.parse_string(FileAccess.get_file_as_string(Atlas.ATLAS_MANIFEST_PATH))
	if not (manifest is Dictionary) or not manifest.get("assets", {}).has(key):
		_fail("Missing canonical resourceKey. Fallback icons are forbidden")
		return
	var entry: Dictionary = manifest["assets"][key]
	var page_id: String = str(entry.get("page", ""))
	var page_path: String = str(Atlas.PAGE_FILE_MAP.get(page_id, ""))
	var rect: Array = entry.get("rect", [])
	if page_path.is_empty() or rect.size() != 4 or entry.get("assetId") != key:
		_fail("Invalid page mapping, asset identity or region")
		return
	if not probe and source_id != key and manifest.get("aliases", {}).get(source_id) != key:
		_fail("The source ID has no explicit atlas binding")
		return
	var lookup_id: String = key if probe else source_id
	Atlas.clear_cache()
	if not Atlas.has_item_icon(lookup_id) or Atlas.resolve_icon_id(lookup_id) != key:
		_fail("The consumer did not resolve the exact atlas key")
		return
	var texture: AtlasTexture = Atlas.get_item_icon(lookup_id)
	var expected := Rect2(float(rect[0]), float(rect[1]), float(rect[2]), float(rect[3]))
	if texture == null or texture.atlas == null or texture.region != expected or not texture.filter_clip or texture != Atlas.get_item_icon(key):
		_fail("Wrong consumer texture, clip flag, page or rectangle")
		return
	var digest: String = _tile_digest(texture)
	if digest.is_empty():
		_fail("Missing pixels from the consumed AtlasTexture")
		return
	var report := {
		"ok": true, "version": 1, "probe": probe, "sourceEntryId": source_id, "entrySha256": receipt_hash,
		"resourceKey": key, "resolvedId": Atlas.resolve_icon_id(lookup_id), "page": page_id, "pagePath": page_path,
		"rect": rect, "tileSha256": digest, "pageSha256": FileAccess.get_sha256(page_path),
		"manifestSha256": FileAccess.get_sha256(Atlas.ATLAS_MANIFEST_PATH), "registrySha256": FileAccess.get_sha256(REGISTRY),
		"helperSha256": FileAccess.get_sha256("res://scripts/atlas_icon_helper.gd"),
		"checkerSha256": FileAccess.get_sha256("res://tests/headless_icon_dropin.gd"),
	}
	var file := FileAccess.open(args[3], FileAccess.WRITE)
	if file == null:
		_fail("Cannot write result")
		return
	file.store_line(JSON.stringify(report))
	file.close()
	print("ICON_DROPIN ", JSON.stringify(report))
	Atlas.clear_cache()
	quit(0)
