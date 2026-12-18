shader_type particles;

// Seat 213B: Godot 4.7 GPU Particle Process Shader
// Features:
// - Proxy height-plane and proxy sphere SDF collision (zero Jolt rigid bodies
//   for decorative sparks, spray, mist, and debris).
// - Gravity and wind drag integration.
// - Velocity stretch metadata packed in CUSTOM (x=life_t, y=speed, z=foam_decay, w=seed).
// - Foam and lifetime decay.

uniform vec3 emit_direction = vec3(0.0, 1.0, 0.0);
uniform float spread_rad : hint_range(0.0, 3.14159) = 0.85;
uniform float initial_velocity_min = 1.8;
uniform float initial_velocity_max = 4.6;
uniform float scale_min = 0.12;
uniform float scale_max = 0.34;
uniform float spawn_radius : hint_range(0.0, 4.0) = 0.12;

uniform vec3 gravity = vec3(0.0, -9.8, 0.0);
uniform vec3 wind_velocity = vec3(0.0, 0.0, 0.0);
uniform float drag : hint_range(0.0, 20.0) = 1.5;

uniform float ground_height = 0.0;
uniform float collision_bounce : hint_range(0.0, 1.0) = 0.35;
uniform float collision_friction : hint_range(0.0, 1.0) = 0.25;
// Optional proxy SDF sphere collider: xyz = world center, w = radius (<= 0 disables)
uniform vec4 sdf_box_center_radius = vec4(0.0, -100.0, 0.0, 0.0);
uniform bool kill_on_collision = false;

uniform float foam_decay_rate : hint_range(0.0, 8.0) = 1.4;
uniform vec4 base_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);

uint hash_u32(uint x) {
	x = ((x >> 16u) ^ x) * 73244475u;
	x = ((x >> 16u) ^ x) * 73244475u;
	x = (x >> 16u) ^ x;
	return x;
}

float rand_unit(inout uint state) {
	state = hash_u32(state);
	return float(state % 65536u) / 65535.0;
}

mat3 build_basis_from_dir(vec3 dir, float particle_scale) {
	vec3 y_axis = length(dir) > 1e-4 ? normalize(dir) : vec3(0.0, 1.0, 0.0);
	vec3 ref_axis = abs(y_axis.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
	vec3 x_axis = normalize(cross(ref_axis, y_axis));
	vec3 z_axis = normalize(cross(x_axis, y_axis));
	return mat3(x_axis * particle_scale, y_axis * particle_scale, z_axis * particle_scale);
}

void start() {
	uint rng = hash_u32(RANDOM_SEED + INDEX * 1973u + NUMBER * 9277u + 17u);

	float u1 = rand_unit(rng);
	float u2 = rand_unit(rng);
	float u3 = rand_unit(rng);
	float u4 = rand_unit(rng);
	float u5 = rand_unit(rng);

	// Sample direction within cone around emit_direction
	vec3 dir_norm = length(emit_direction) > 1e-4 ? normalize(emit_direction) : vec3(0.0, 1.0, 0.0);
	vec3 ref_axis = abs(dir_norm.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
	vec3 tangent = normalize(cross(ref_axis, dir_norm));
	vec3 bitangent = normalize(cross(dir_norm, tangent));

	float phi = u1 * 6.2831853;
	float cos_max = cos(clamp(spread_rad, 0.0, 3.14159));
	float cos_theta = mix(1.0, cos_max, u2);
	float sin_theta = sqrt(max(0.0, 1.0 - cos_theta * cos_theta));
	vec3 sample_dir = normalize(
		dir_norm * cos_theta +
		(tangent * cos(phi) + bitangent * sin(phi)) * sin_theta
	);

	float speed = mix(initial_velocity_min, initial_velocity_max, u3);
	VELOCITY = sample_dir * speed;

	float p_scale = mix(scale_min, scale_max, u4);
	vec3 spawn_offset = (tangent * cos(phi) + bitangent * sin(phi)) * (spawn_radius * sqrt(u5));
	vec3 start_pos = EMISSION_TRANSFORM[3].xyz + spawn_offset;

	mat3 basis = build_basis_from_dir(VELOCITY, p_scale);
	TRANSFORM = mat4(
		vec4(basis[0], 0.0),
		vec4(basis[1], 0.0),
		vec4(basis[2], 0.0),
		vec4(start_pos, 1.0)
	);

	COLOR = base_color;
	// CUSTOM: x=normalized_life, y=speed, z=foam_decay, w=seed
	CUSTOM = vec4(0.0, speed, 1.0, u5);
	ACTIVE = true;
}

void process() {
	float safe_lifetime = max(LIFETIME, 0.001);
	float life_t = CUSTOM.x + DELTA / safe_lifetime;
	if (life_t >= 1.0) {
		ACTIVE = false;
	} else {
		// Integrate gravity and wind drag
		VELOCITY += gravity * DELTA;
		VELOCITY += (wind_velocity - VELOCITY) * clamp(drag * DELTA, 0.0, 1.0);

		vec3 pos = TRANSFORM[3].xyz + VELOCITY * DELTA;
		bool alive = true;

		// Proxy ground-height collision
		if (pos.y < ground_height) {
			if (kill_on_collision) {
				ACTIVE = false;
				alive = false;
			} else {
				pos.y = ground_height;
				if (VELOCITY.y < 0.0) {
					VELOCITY.y = abs(VELOCITY.y) * collision_bounce;
				}
				VELOCITY.xz *= (1.0 - collision_friction);
			}
		}

		// Optional proxy sphere SDF collision
		if (alive && sdf_box_center_radius.w > 0.001) {
			vec3 rel = pos - sdf_box_center_radius.xyz;
			float dist = length(rel);
			if (dist < sdf_box_center_radius.w) {
				if (kill_on_collision) {
					ACTIVE = false;
					alive = false;
				} else {
					vec3 n = dist > 1e-4 ? (rel / dist) : vec3(0.0, 1.0, 0.0);
					pos = sdf_box_center_radius.xyz + n * sdf_box_center_radius.w;
					float vn = dot(VELOCITY, n);
					if (vn < 0.0) {
						VELOCITY -= (1.0 + collision_bounce) * vn * n;
						VELOCITY *= (1.0 - collision_friction * 0.5);
					}
				}
			}
		}

		if (alive) {
			float current_speed = length(VELOCITY);
			float p_scale = max(0.005, length(TRANSFORM[0].xyz));
			mat3 basis = build_basis_from_dir(VELOCITY, p_scale);

			TRANSFORM = mat4(
				vec4(basis[0], 0.0),
				vec4(basis[1], 0.0),
				vec4(basis[2], 0.0),
				vec4(pos, 1.0)
			);

			float foam_decay = exp(-life_t * foam_decay_rate);
			CUSTOM = vec4(life_t, current_speed, foam_decay, CUSTOM.w);
		}
	}
}
