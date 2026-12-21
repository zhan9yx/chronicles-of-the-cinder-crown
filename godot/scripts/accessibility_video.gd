class_name AccessibilityVideo
extends Node

## Video accessibility options strictly decoupled from gameplay determinism
## (Blueprint section 3.5 Seat 413A).
##
## Covers:
## - Reduced camera shake
## - Flash / strobe luminance limiter
## - High-contrast UI and silhouette assist
## - Colorblind LUT mode (none, protanopia, deuteranopia, tritanopia)
## - Subtitle scale (0.75..2.0)

const VALID_COLORBLIND_MODES: Array[String] = [
	"none",
	"protanopia",
	"deuteranopia",
	"tritanopia",
]

var reduced_camera_shake: bool = false
var flash_strobe_limiter: bool = true
var high_contrast_ui: bool = false
var silhouette_assist: bool = false
var colorblind_lut_mode: String = "none"
var subtitle_scale: float = 1.0


func apply_options(opts: Dictionary) -> Dictionary:
	if opts.has("reduced_camera_shake"):
		reduced_camera_shake = bool(opts["reduced_camera_shake"])
	if opts.has("flash_strobe_limiter"):
		flash_strobe_limiter = bool(opts["flash_strobe_limiter"])
	if opts.has("high_contrast_ui"):
		high_contrast_ui = bool(opts["high_contrast_ui"])
	if opts.has("silhouette_assist"):
		silhouette_assist = bool(opts["silhouette_assist"])
	if opts.has("colorblind_lut_mode"):
		var mode: String = str(opts["colorblind_lut_mode"]).strip_edges().to_lower()
		if VALID_COLORBLIND_MODES.has(mode):
			colorblind_lut_mode = mode
	if opts.has("subtitle_scale"):
		subtitle_scale = clampf(float(opts["subtitle_scale"]), 0.75, 2.0)

	return get_options()


func get_options() -> Dictionary:
	return {
		"ok": true,
		"reduced_camera_shake": reduced_camera_shake,
		"camera_shake_multiplier": 0.15 if reduced_camera_shake else 1.0,
		"flash_strobe_limiter": flash_strobe_limiter,
		"max_flash_luminance_delta_per_sec": 0.35 if flash_strobe_limiter else 1.0,
		"high_contrast_ui": high_contrast_ui,
		"silhouette_assist": silhouette_assist,
		"colorblind_lut_mode": colorblind_lut_mode,
		"subtitle_scale": subtitle_scale,
		"affects_gameplay_determinism": false,
	}
