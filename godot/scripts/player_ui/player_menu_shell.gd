extends RefCounted

## Character, inventory, workshop, journal and map folios share one entry list
## so the field toolbar and the folio spine open the same pages in the same order.

const ENTRIES: Array[Dictionary] = [
	{"glyph": "bag", "panel": "inventory", "icon": "backpack", "title": "行囊", "key": "I"},
	{"glyph": "wardrobe", "panel": "character", "icon": "wardrobe", "title": "衣柜", "key": "C"},
	{"glyph": "lute", "panel": "workshop", "icon": "anvil", "title": "工坊", "key": "K"},
	{"glyph": "journal", "panel": "journal", "icon": "journal", "title": "日志", "key": "J"},
	{"glyph": "codex", "panel": "map", "icon": "map", "title": "舆图", "key": "M"},
]


## Hover text: the folio name with its key, nothing more.
static func tooltip_for(entry: Dictionary) -> String:
	return "%s [%s]" % [entry.title, entry.key]


static func entry_for_panel(panel_name: String) -> Dictionary:
	for entry: Dictionary in ENTRIES:
		if entry.panel == panel_name:
			return entry
	return {}


static func panel_names() -> PackedStringArray:
	var names := PackedStringArray()
	for entry: Dictionary in ENTRIES:
		names.append(entry.panel)
	return names
