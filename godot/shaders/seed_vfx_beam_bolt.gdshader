shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 14: High-contrast beam, multi-branch jagged lightning bolt, helical thrust lance & fletch-wake ribbon shader.
// Zero depth-texture sampling overhead; driven strictly by hitstop-scaled u_local_time.
// u_style_variant:
//   0 = Overlord/BG3 Arcane/Holy/Shadow Beam (laser core + 2 counter-rotating helical ribbons + arcane ticks)
//   1 = Multi-Branch Jagged Lightning Bolt (stepped-voltage core + companion arc + procedural side-forks)
//   2 = Helical Piercing Spear/Rapier Thrust Cone (spiraling wind-shear threads + Mach chevrons + needle tip)
//   3 = Aerodynamic Bow/Crossbow Fletch-Wake Ribbon (razor needle core + twin sleek fletch wind-shears)
//   4 = Stretched Pearlescent Spider-Silk Strand Projectile (braided multi-strand silk + glistening micro-beads)
//   5 = Acidic Venom Sting / Spit Stream (corrosive emerald-violet razor stream + sizzling acid droplet notches)
// u_vfx_tier: 1 = understated grounded wind-thread (restrained alpha 0.30..0.42), 2 = adventurer skill, 3 = epic HDR.

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;
uniform int u_style_variant = 0;

uniform vec4 u_wake_color : source_color = vec4(0.10, 0.30, 0.72, 0.94);
uniform vec4 u_body_color : source_color = vec4(0.32, 0.78, 1.0, 0.98);
uniform vec4 u_core_color : source_color = vec4(0.96, 0.99, 1.0, 1.0);
uniform float u_emission_energy : hint_range(0.0, 14.0) = 4.5;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;

uniform float u_noise_scale : hint_range(1.0, 28.0) = 10.0;
uniform float u_scroll_speed : hint_range(-20.0, 20.0) = 11.0;
uniform float u_erode_width : hint_range(0.025, 0.05) = 0.032;

uniform float u_branch_intensity : hint_range(0.0, 2.0) = 1.0;
uniform float u_helix_twist : hint_range(0.0, 12.0) = 4.0;
uniform int u_vfx_tier = 2;

const float PI_VAL = 3.14159265;

float hash11(float p) {
	p = fract(p * 0.1031);
	p *= p + 33.33;
	p *= p + p;
	return fract(p);
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float value_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
		mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}

// Piecewise-linear stepped-voltage zigzag polyline so bolts form crisp diagonal lightning kinks.
float lightning_path(float along, float seg_count, float frame_seed, float amp) {
	float x = along * seg_count;
	float idx = floor(x);
	float f = fract(x);
	float v0 = (hash11(idx * 1.73 + frame_seed * 7.31) - 0.5) * 2.0 * amp;
	float v1 = (hash11((idx + 1.0) * 1.73 + frame_seed * 7.31) - 0.5) * 2.0 * amp;
	float env = smoothstep(0.0, 0.09, along) * (1.0 - smoothstep(0.91, 1.0, along));
	return mix(v0, v1, f) * env;
}

void fragment() {
	float along = clamp(UV.x, 0.0, 1.0);
	float signed_across = UV.y * 2.0 - 1.0;
	float across = abs(signed_across);
	float t = u_local_time;
	float ew = clamp(u_erode_width, 0.025, 0.045);
	float life = clamp(u_fade_alpha, 0.0, 1.0);

	float core_mask = 0.0;
	float outer_mask = 0.0;
	float ribbon_accent = 0.0;
	float mask_extra = 1.0;
	float end_taper = smoothstep(0.0, 0.05, along) * (1.0 - smoothstep(0.92, 1.0, along));
	bool use_bio_palette = false;
	vec3 bio_col = vec3(0.0);
	float bio_glow = 1.0;

	if (u_style_variant == 4) {
		// 4 = Stretched Pearlescent Spider-Silk Strand Projectile (braided silvery-ivory multi-strand web + micro-beads)
		float taper = clamp(1.0 - along * 0.45, 0.32, 1.0);
		float s1_y = sin(along * 18.0 - t * 6.5) * 0.22 * taper;
		float s2_y = sin(along * 18.0 - t * 6.5 + 2.0944) * 0.22 * taper;
		float s3_y = sin(along * 18.0 - t * 6.5 + 4.1888) * 0.22 * taper;
		float strand1 = 1.0 - smoothstep(0.045, 0.090, abs(signed_across - s1_y));
		float strand2 = 1.0 - smoothstep(0.040, 0.085, abs(signed_across - s2_y));
		float strand3 = 1.0 - smoothstep(0.040, 0.085, abs(signed_across - s3_y));
		float center_taut = 1.0 - smoothstep(0.055 * taper, 0.11 * taper, across);

		// Subtle glistening dew micro-beads along strand length
		float bead_u = fract(along * 9.0 - t * 1.4) - 0.5;
		float bead_id = floor(along * 9.0 - t * 1.4);
		float bead_y = sin((bead_id + 0.5) / 9.0 * 18.0 - t * 6.5) * 0.16 * taper;
		float beads = (1.0 - smoothstep(0.09, 0.16, length(vec2(bead_u * 0.75, signed_across - bead_y)))) * step(0.35, hash11(bead_id * 7.1));

		core_mask = clamp(center_taut * 0.65 + beads, 0.0, 1.0);
		outer_mask = clamp(max(center_taut, max(strand1, max(strand2, strand3))) + beads, 0.0, 1.0);
		ribbon_accent = clamp(max(strand1, max(strand2, strand3)), 0.0, 1.0);
		end_taper = smoothstep(0.0, 0.04, along) * (1.0 - smoothstep(0.92, 1.0, along));

		use_bio_palette = true;
		vec3 cool_web = vec3(0.76, 0.83, 0.92);
		vec3 pearl_web = vec3(0.945, 0.961, 0.976);
		bio_col = mix(cool_web, pearl_web, clamp(core_mask * 0.75 + ribbon_accent * 0.45, 0.0, 1.0));
		bio_glow = mix(0.78, 1.25, beads);
	} else if (u_style_variant == 5) {
		// 5 = Acidic Venom Sting / Spit Stream (corrosive emerald-violet needle + sizzling acid droplet notches)
		float taper = clamp(1.0 - along * 0.72, 0.14, 1.0);
		float wave_y = sin(along * 16.0 - t * u_scroll_speed * 0.9) * 0.16 * taper;
		float d_acid = abs(signed_across - wave_y);

		float acid_core = 1.0 - smoothstep(0.11 * taper, 0.18 * taper, d_acid);
		float acid_sheath = 1.0 - smoothstep(0.42 * taper, 0.54 * taper, d_acid);

		// Sizzling acid droplet notches trailing along the sides
		vec2 dg = vec2(along * 14.0 - t * u_scroll_speed * 0.65, signed_across * 4.5);
		vec2 did = floor(dg);
		vec2 df = fract(dg) - 0.5;
		float d_keep = step(0.62, hash21(did + vec2(4.3, 8.9)));
		float drops = (1.0 - smoothstep(0.14, 0.24, length(df))) * d_keep * smoothstep(0.18, 0.65, across);
		float notch = value_noise(vec2(along * 15.0 - t * u_scroll_speed * 0.7, UV.y * 6.0));
		float fizz = smoothstep(0.26 - ew, 0.26 + ew, notch + (1.0 - along) * 0.35);

		core_mask = clamp(acid_core + drops * 0.85, 0.0, 1.0);
		outer_mask = clamp(max(acid_sheath * fizz, max(acid_core, drops)), 0.0, 1.0);
		ribbon_accent = clamp(drops + (acid_sheath - acid_core), 0.0, 1.0);
		end_taper = smoothstep(0.0, 0.04, along) * (1.0 - smoothstep(0.90, 1.0, along));

		use_bio_palette = true;
		vec3 plum_edge = vec3(0.11, 0.04, 0.18);
		vec3 emerald_mid = vec3(0.133, 0.773, 0.369);
		vec3 lime_core = vec3(0.745, 0.949, 0.392);
		bio_col = mix(plum_edge, emerald_mid, clamp(acid_sheath * 0.85 + drops * 0.5, 0.0, 1.0));
		bio_col = mix(bio_col, lime_core, clamp(acid_core + drops * 0.85, 0.0, 1.0));
		bio_glow = mix(0.65, max(1.45, u_emission_energy * 0.68), clamp(core_mask + drops * 0.6, 0.0, 1.0));
	} else if (u_style_variant == 1) {
		// 1 = Multi-Branch Jagged Lightning Bolt
		float frame_step = floor(t * 22.0);
		float main_y = lightning_path(along, 14.0, frame_step, 0.42);
		float sub_y = lightning_path(along, 22.0, frame_step + 19.4, 0.56);

		float d_main = abs(signed_across - main_y);
		float d_sub = abs(signed_across - sub_y);

		float main_core = 1.0 - smoothstep(0.07 - ew * 0.5, 0.09 + ew * 0.5, d_main);
		float main_halo = 1.0 - smoothstep(0.24 - ew, 0.30 + ew, d_main);
		float sub_arc = (1.0 - smoothstep(0.035, 0.075, d_sub)) * 0.85;

		// Procedural branching side-forks shooting outward from segment kinks
		float fork_mask = 0.0;
		if (u_branch_intensity > 0.01) {
			float cell_n = 7.0;
			float fx = along * cell_n;
			float fid = floor(fx);
			float flocal = fract(fx);
			float has_fork = step(clamp(0.62 - u_branch_intensity * 0.16, 0.22, 0.78), hash11(fid * 5.9 + frame_step * 11.3));
			float dir_sign = (hash11(fid * 9.1 + frame_step * 3.7) > 0.5) ? 1.0 : -1.0;
			float kink_y = lightning_path((fid + 0.15) / cell_n, 14.0, frame_step, 0.42);
			float branch_len = mix(0.28, 0.78, hash11(fid * 17.3 + frame_step * 2.9));
			float branch_t = clamp((flocal - 0.12) / max(branch_len, 0.15), 0.0, 1.0);
			float branch_jog = (hash11(floor(branch_t * 4.0) + fid * 13.0 + frame_step * 5.1) - 0.5) * 0.12;
			float branch_y = kink_y + dir_sign * branch_t * 0.62 + branch_jog;
			float branch_w = mix(0.055, 0.014, branch_t);
			float in_span = step(0.12, flocal) * (1.0 - smoothstep(0.12 + branch_len - 0.04, 0.12 + branch_len + 0.02, flocal));
			float fork_d = abs(signed_across - branch_y);
			fork_mask = (1.0 - smoothstep(branch_w, branch_w + 0.035, fork_d)) * in_span * has_fork * clamp(u_branch_intensity, 0.0, 1.6);
		}

		float bolt_flicker = 0.76 + 0.24 * step(0.28, hash11(frame_step * 3.1 + 0.4));
		float life_cut = 1.0 - smoothstep(0.68, 1.0, u_progress);
		mask_extra = bolt_flicker * life_cut;

		core_mask = clamp(main_core + sub_arc * 0.65 + fork_mask * 0.80, 0.0, 1.0);
		outer_mask = clamp(main_halo + sub_arc * 0.90 + fork_mask, 0.0, 1.0);
		ribbon_accent = clamp(sub_arc + fork_mask, 0.0, 1.0);
	} else if (u_style_variant == 2) {
		// 2 = Helical Piercing Spear / Rapier Thrust Cone
		float taper = mix(0.92, 0.14, along);
		float twist = max(u_helix_twist, 2.0);

		// Tight spiraling wind-shear threads
		float spiral1 = sin(along * twist * PI_VAL * 1.3 - t * u_scroll_speed * 0.75) * 0.52 * taper;
		float spiral2 = sin(along * twist * PI_VAL * 1.3 + PI_VAL - t * u_scroll_speed * 0.75) * 0.52 * taper;
		float thread1 = 1.0 - smoothstep(0.055 * taper, 0.11 * taper + 0.02, abs(signed_across - spiral1));
		float thread2 = 1.0 - smoothstep(0.045 * taper, 0.095 * taper + 0.02, abs(signed_across - spiral2));

		// Forward-rushing crisp Mach chevrons
		float chev_phase = fract(along * 7.5 - t * u_scroll_speed * 0.42 + across * 0.68);
		float chev_rib = smoothstep(0.22 - ew, 0.22 + ew, chev_phase) * (1.0 - smoothstep(0.76, 0.86, chev_phase));

		// Sharp white needle tip
		float needle_w = mix(0.20, 0.06, along);
		float needle_core = 1.0 - smoothstep(needle_w - ew * 0.6, needle_w + ew * 0.6, across);
		float tip_flare = smoothstep(0.72, 0.95, along) * (1.0 - smoothstep(0.10, 0.24, across));
		float cone_body = (1.0 - smoothstep(0.84 * taper - ew, 0.84 * taper + ew, across)) * mix(0.32, 1.0, chev_rib);

		mask_extra = 1.0 - smoothstep(0.78, 1.0, u_progress);
		core_mask = clamp(needle_core + tip_flare + max(thread1, thread2) * 0.65, 0.0, 1.0);
		outer_mask = clamp(cone_body + max(thread1, thread2) * 0.92 + needle_core, 0.0, 1.0);
		ribbon_accent = clamp(max(thread1, thread2) + chev_rib * 0.6, 0.0, 1.0);
		end_taper = smoothstep(0.0, 0.06, along) * (1.0 - smoothstep(0.96, 1.0, along));
	} else if (u_style_variant == 3) {
		// 3 = Aerodynamic Bow / Crossbow Fletch-Wake Ribbon
		float taper = clamp(1.0 - along * 0.86, 0.08, 1.0);
		float needle_w = 0.16 * taper;
		float needle_core = 1.0 - smoothstep(needle_w - ew * 0.5, needle_w + ew * 0.5, across);

		// Twin sleek fletch wind-shears symmetric around center axis
		float fletch_offset = mix(0.38, 0.14, along);
		float fletch_w = mix(0.11, 0.04, along);
		float fletch_shears = 1.0 - smoothstep(fletch_w - ew * 0.5, fletch_w + ew * 0.5, abs(across - fletch_offset));

		float air_cut = value_noise(vec2(along * 14.0 - t * u_scroll_speed * 0.55, UV.y * 6.0));
		float slipstream = smoothstep(0.24 - ew, 0.24 + ew, air_cut + (1.0 - along) * 0.52);

		core_mask = clamp(needle_core + fletch_shears * 0.45 * (1.0 - along * 0.5), 0.0, 1.0);
		outer_mask = clamp((needle_core + fletch_shears * 0.92 + (1.0 - smoothstep(0.62 * taper, 0.72 * taper, across)) * 0.48) * slipstream, 0.0, 1.0);
		ribbon_accent = fletch_shears;
		end_taper = 1.0 - smoothstep(0.88, 1.0, along);
	} else {
		// 0 = Volumetric-feel Tapered Spell Beam (hard-edged cel rim + laser core + counter-rotating helices + arcane ticks)
		float twist = max(u_helix_twist, 1.5);
		float beam_taper = mix(0.76, 1.0, smoothstep(0.0, 0.14, along)) * mix(1.0, 0.58, smoothstep(0.74, 1.0, along));
		float pulse = 0.03 * sin(along * 18.0 - t * u_scroll_speed * 1.1);
		float core_w = (0.18 + pulse) * beam_taper;
		float body_w = 0.68 * beam_taper;

		// Blinding white-hot central laser core
		float laser_core = 1.0 - smoothstep(core_w - ew * 0.6, core_w + ew * 0.6, across);

		// Hard-edged cel rim band for crisp daylight & dark-interior readability
		float cel_rim = smoothstep(body_w - 0.10, body_w - 0.04, across) * (1.0 - smoothstep(body_w + 0.01, body_w + 0.06, across));

		// Two counter-rotating crisp helical energy ribbons wrapping the core
		float h1_y = sin(along * twist * PI_VAL - t * u_scroll_speed * 0.68) * 0.60 * beam_taper;
		float h2_y = sin(along * twist * PI_VAL * 0.85 + t * u_scroll_speed * 0.52 + 1.5708) * 0.52 * beam_taper;
		float helix1 = 1.0 - smoothstep(0.070, 0.120, abs(signed_across - h1_y));
		float helix2 = 1.0 - smoothstep(0.056, 0.106, abs(signed_across - h2_y));

		// Scrolling arcane tick pulses rushing along the beam
		float tick_wave = smoothstep(0.86, 0.94, cos((along * u_noise_scale * 0.9 - t * u_scroll_speed * 0.55) * PI_VAL * 2.0));
		float arcane_ticks = tick_wave * (1.0 - smoothstep(0.55 * beam_taper, 0.78 * beam_taper, across));

		float flow = value_noise(vec2(along * u_noise_scale - t * u_scroll_speed * 0.45, UV.y * 5.0));
		float base_sheath = (1.0 - smoothstep(body_w - ew, body_w + ew, across)) * (0.48 + 0.32 * step(0.36, flow));

		mask_extra = 1.0 - smoothstep(0.68, 1.0, u_progress);
		core_mask = clamp(laser_core + max(helix1, helix2) * 0.55 + arcane_ticks * 0.65 + cel_rim * 0.42, 0.0, 1.0);
		outer_mask = clamp(base_sheath + laser_core + cel_rim * 0.92 + helix1 * 0.95 + helix2 * 0.85 + arcane_ticks * 0.80, 0.0, 1.0);
		ribbon_accent = clamp(max(helix1, helix2) + arcane_ticks * 0.75 + cel_rim * 0.65, 0.0, 1.0);
	}

	bool grounded_thread = (u_vfx_tier <= 1 && !use_bio_palette);
	float tier_energy = (u_vfx_tier >= 3) ? 1.32 : 1.0;

	if (u_pass_mode == 1) {
		if (grounded_thread) {
			// Grounded basic tier: thin understated wind-thread glint, zero neon blowout
			float thin_core = core_mask * (1.0 - smoothstep(0.14, 0.24, across));
			float thread_alpha = clamp(thin_core * end_taper * mask_extra * life * 0.36, 0.0, 0.38);
			if (thread_alpha <= 0.008) {
				discard;
			}
			vec3 wind_glint = mix(vec3(0.78, 0.84, 0.90), u_core_color.rgb, 0.32);
			ALBEDO = vec3(0.0);
			EMISSION = wind_glint * 0.58 * thread_alpha;
			ALPHA = 0.0;
		} else {
			float razor_alpha = clamp(core_mask * end_taper * mask_extra * life, 0.0, 1.0);
			if (razor_alpha <= 0.008) {
				discard;
			}
			vec3 pass1_rgb = use_bio_palette ? bio_col : u_core_color.rgb;
			float pass1_e = use_bio_palette ? (bio_glow * 1.15) : (u_emission_energy * tier_energy * (1.35 + 0.35 * ribbon_accent));
			ALBEDO = vec3(0.0);
			EMISSION = pass1_rgb * pass1_e * razor_alpha;
			ALPHA = 0.0;
		}
	} else {
		if (grounded_thread) {
			// Grounded basic tier: clean restrained translucent wind-thread (alpha 0.30..0.42)
			float thin_body = outer_mask * (1.0 - smoothstep(0.32, 0.52, across));
			float body_alpha = clamp(thin_body * end_taper * mask_extra * life * mix(0.30, 0.42, core_mask), 0.0, 0.42);
			if (body_alpha <= 0.008) {
				discard;
			}
			vec3 wind_rgb = mix(vec3(0.62, 0.68, 0.76), mix(vec3(0.86, 0.90, 0.95), u_core_color.rgb, 0.30), core_mask);
			ALBEDO = vec3(0.0);
			EMISSION = wind_rgb * 0.60 * body_alpha;
			ALPHA = body_alpha;
		} else if (use_bio_palette) {
			float body_alpha = clamp(outer_mask * end_taper * mask_extra * life * mix(0.82, 0.98, core_mask), 0.0, 1.0);
			if (body_alpha <= 0.008) {
				discard;
			}
			ALBEDO = vec3(0.0);
			EMISSION = bio_col * bio_glow * body_alpha;
			ALPHA = body_alpha;
		} else {
			float body_alpha = clamp(outer_mask * end_taper * mask_extra * life * mix(u_wake_color.a, u_body_color.a, max(core_mask, ribbon_accent)), 0.0, 1.0);
			if (body_alpha <= 0.008) {
				discard;
			}
			float hard_cel_band = smoothstep(0.58, 0.66, across) * (1.0 - smoothstep(0.76, 0.84, across));
			vec3 col = mix(u_wake_color.rgb, u_body_color.rgb, clamp(smoothstep(0.24, 0.66, 1.0 - across) + ribbon_accent * 0.65, 0.0, 1.0));
			col = mix(col, u_core_color.rgb, clamp(core_mask * 0.92 + hard_cel_band * 0.36, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = col * max(0.90, u_emission_energy * tier_energy * (0.52 + 0.72 * core_mask + 0.22 * ribbon_accent + 0.25 * hard_cel_band)) * body_alpha;
			ALPHA = body_alpha;
		}
	}
}
