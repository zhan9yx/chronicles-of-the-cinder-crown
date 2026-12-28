# SunshineClouds2 (Vendored MIT)

Vendored from [`Bonkahe/SunshineClouds2`](https://github.com/Bonkahe/SunshineClouds2) (commit `a73a80b08fb37b255f8f10d49debd71e5541bd70`) under the MIT License (`LICENSE`).

## Chronicles of the Cinder Crown Integration Notes

- Serves as the live GPU `High`/`Ultra` 3D compute-raymarched volumetric cloud pass inside the Hybrid Dual-Tier Living Sky architecture.
- Driven exclusively through `SeedSunshineCloudsBridge` from authoritative `SeedLightingFrame` frames (single-writer SSOT, zero direct environment or sun mutation).
- Strictly gated OFF under `DisplayServer.get_name() == "headless"` and on `Low`/`Medium` tiers so headless verification suites run with `0` RID/orphan leaks and zero compositor crashes.
- Configured with `atmospheric_density = 0.0` and `fog_effect_ground = 0.0` (plus GLSL early-out guard) so `SeedLightingFrame` remains the sole owner of atmospheric extinction (zero double fog).
- Runs at `EFFECT_CALLBACK_TYPE_PRE_TRANSPARENT`, coexisting cleanly with `FluidCompositorEffect` (`EFFECT_CALLBACK_TYPE_POST_OPAQUE`).
- Curl noise 3D sheet downsampled cleanly from 128^3 TGA to 64^3 RGB PNG (`NoiseTextures/curl_noise_varied.png`) with an automatic runtime `ImageTexture3D` fallback if not yet imported.
