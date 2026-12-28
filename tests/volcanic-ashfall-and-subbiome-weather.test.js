import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  entryId as ASHFALL_ENTRY_ID,
  atmosphereProfile as ASHFALL_PROFILE,
} from '../src/content/packs/weather_curtains/standalone/w16_volcanic_ashfall_curtain.js';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const ATMO_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_atmosphere_weather_v2.gd');
const LIGHTING_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_lighting_frame.gd');
const RULES_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_biome_rules.json');
const TEST_SELF_PATH = path.join(REPO_ROOT, 'tests/volcanic-ashfall-and-subbiome-weather.test.js');

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function hexToRgb01(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

function stripCommentsAndStringsForBraces(source) {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        if (source[i] === '\n') break;
        i++;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function assertColorApprox(actualTuple, hexExpected, label) {
  const expected = hexToRgb01(hexExpected);
  for (let i = 0; i < 3; i++) {
    assert.ok(
      Math.abs(actualTuple[i] - expected[i]) <= 0.002,
      `${label}[${i}] mismatch: got ${actualTuple[i]}, expected ~${expected[i].toFixed(3)} from 0x${hexExpected.toString(16)}`
    );
  }
}

function extractConstColor(src, keyName) {
  const re = new RegExp(`"${keyName}":\\s*Color\\(\\s*([0-9.]+),\\s*([0-9.]+),\\s*([0-9.]+),\\s*([0-9.]+)\\s*\\)`);
  const m = src.match(re);
  assert.ok(m, `Missing Color constant for "${keyName}"`);
  return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
}

function extractConstNumber(src, keyName) {
  const re = new RegExp(`"${keyName}":\\s*([0-9.]+)`);
  const m = src.match(re);
  assert.ok(m, `Missing numeric constant for "${keyName}"`);
  return Number(m[1]);
}

function extractSection(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  assert.ok(s >= 0, `Missing section start marker: ${startMarker}`);
  const e = src.indexOf(endMarker, s + startMarker.length);
  assert.ok(e > s, `Missing section end marker: ${endMarker}`);
  return src.slice(s, e);
}

test('seed_atmosphere_weather_v2.gd registers first-class ashfall matching live w16_volcanic_ashfall_curtain.js', () => {
  assert.equal(ASHFALL_ENTRY_ID, 'w16_volcanic_ashfall_curtain');
  const atmo = fs.readFileSync(ATMO_PATH, 'utf8');

  // Asset ID constant matches live standalone weather curtain module
  const idMatch = atmo.match(/const ASHFALL_WEATHER_CURTAIN_ASSET_ID:\s*String\s*=\s*"([^"]+)"/);
  assert.ok(idMatch, 'Missing ASHFALL_WEATHER_CURTAIN_ASSET_ID constant');
  assert.equal(idMatch[1], ASHFALL_ENTRY_ID);

  // EverydayWeather preserves 0..5 enum indices and appends ASHFALL = 6
  const enumBlock = extractSection(atmo, 'enum EverydayWeather {', '}');
  assert.match(enumBlock, /CLEAR\s*=\s*0/);
  assert.match(enumBlock, /OVERCAST\s*=\s*1/);
  assert.match(enumBlock, /RAIN\s*=\s*2/);
  assert.match(enumBlock, /STORM\s*=\s*3/);
  assert.match(enumBlock, /SNOW\s*=\s*4/);
  assert.match(enumBlock, /VALLEY_MIST\s*=\s*5/);
  assert.match(enumBlock, /ASHFALL\s*=\s*6/);

  // ASHFALL_ATMOSPHERE_PROFILE mirrors live w16_volcanic_ashfall_curtain.js atmosphereProfile
  const profBlock = extractSection(atmo, 'const ASHFALL_ATMOSPHERE_PROFILE: Dictionary = {', '\n}\n');
  assert.equal(extractConstNumber(profBlock, 'fog_density'), ASHFALL_PROFILE.fogDensity);
  assert.equal(extractConstNumber(profBlock, 'ash_accumulation_factor'), ASHFALL_PROFILE.ashAccumulationFactor);
  assert.equal(extractConstNumber(profBlock, 'ember_drift_factor'), ASHFALL_PROFILE.emberDriftFactor);
  assert.equal(extractConstNumber(profBlock, 'wind_drift_mps'), ASHFALL_PROFILE.windDriftMps);
  assert.equal(extractConstNumber(profBlock, 'ambient_warmth'), ASHFALL_PROFILE.ambientWarmth);
  assert.equal(extractConstNumber(profBlock, 'vol_fog_anisotropy'), ASHFALL_PROFILE.volumetricFog.anisotropy);
  assert.equal(extractConstNumber(profBlock, 'vol_fog_height_falloff'), ASHFALL_PROFILE.volumetricFog.heightFalloff);
  assert.equal(extractConstNumber(profBlock, 'vol_fog_length_m'), ASHFALL_PROFILE.volumetricFog.lengthM);
  assert.equal(extractConstNumber(profBlock, 'vol_fog_ambient_inject'), ASHFALL_PROFILE.volumetricFog.ambientInject);
  assert.equal(extractConstNumber(profBlock, 'vol_fog_sky_affect'), ASHFALL_PROFILE.volumetricFog.skyAffect);
  assertColorApprox(extractConstColor(profBlock, 'vol_fog_albedo'), ASHFALL_PROFILE.volumetricFog.albedo, 'vol_fog_albedo');
  assertColorApprox(extractConstColor(profBlock, 'vol_fog_emission'), ASHFALL_PROFILE.volumetricFog.emission, 'vol_fog_emission');

  // Dry ashfall everyday profile (zero wetness accumulation) & full parser/string mappings
  assert.match(atmo, /if idx >= 0 and idx <= 6:/);
  assert.match(atmo, /"ashfall", "ash", "volcanic_ashfall", "volcanic_cinder_ashfall":\s*\n\t\t\t\treturn EverydayWeather\.ASHFALL/);
  assert.match(atmo, /EverydayWeather\.ASHFALL:\s*\n\t\t\treturn "Ashfall"/);
  assert.match(atmo, /EverydayWeather\.ASHFALL:\s*\n\t\t\treturn "ashfall"/);
  const ashfallEverydayBlock = extractSection(atmo, 'EverydayWeather.ASHFALL:\n\t\t\treturn {', '\n\t\t_:');
  assert.equal(extractConstNumber(ashfallEverydayBlock, 'wetness_target'), 0.0);
  assert.ok(extractConstNumber(ashfallEverydayBlock, 'cloud_cover') >= 0.8);
  assert.ok(extractConstNumber(ashfallEverydayBlock, 'fog_bias') >= 0.45);

  // produce_lighting_intent conditionally includes weather_curtain_id strictly for ashfall
  const intentFn = extractSection(atmo, 'func produce_lighting_intent() -> Dictionary:', '\n\nfunc get_everyday_weather_name()');
  assert.match(intentFn, /var active_weather_id:\s*String\s*=\s*get_active_weather_id\(\)/);
  assert.match(intentFn, /"weather_id":\s*active_weather_id/);
  assert.match(intentFn, /if active_weather_id == "ashfall":\s*\n\t\tintent\["weather_curtain_id"\]\s*=\s*ASHFALL_WEATHER_CURTAIN_ASSET_ID/);
  assert.match(intentFn, /intent\["biome_atmo"\]\s*=/);

  // Ashfall particle rig matches w16 direction/spread/gravity/alpha without ParticleProcessMaterial
  const precipFn = extractSection(atmo, 'func _configure_precipitation_particles() -> void:', '\n\nfunc _configure_anomalous_particles()');
  assert.match(precipFn, /eff_weather == EverydayWeather\.ASHFALL/);
  assert.ok(precipFn.includes(`Vector3(${ASHFALL_PROFILE.gpuParticles3D.direction.join(', ')}).normalized()`));
  assert.ok(precipFn.includes(`deg_to_rad(${ASHFALL_PROFILE.gpuParticles3D.spreadDeg.toFixed(1)})`));
  assert.ok(precipFn.includes(`Vector3(${ASHFALL_PROFILE.gpuParticles3D.gravity.join(', ')})`));
});

test('volcanic biome weather bias handles volcanic_ash and cinder_charred_thicket while preserving zero-drift defaults and overrides', () => {
  const atmo = fs.readFileSync(ATMO_PATH, 'utf8');

  assert.match(atmo, /const ASHFALL_VOLCANIC_BIOMES:\s*Array\[String\]\s*=\s*\["volcanic_ash"\]/);
  assert.match(atmo, /const ASHFALL_VOLCANIC_SUB_BIOMES:\s*Array\[String\]\s*=\s*\["cinder_charred_thicket"\]/);
  assert.match(atmo, /func resolve_biome_weather_bias\(base_weather_id:\s*String\s*=\s*""\)\s*->\s*String:/);
  assert.match(atmo, /func get_active_weather_id\(\)\s*->\s*String:/);
  assert.match(atmo, /func set_everyday_weather\(weather:\s*Variant,\s*explicit_override:\s*bool\s*=\s*false\)\s*->\s*Dictionary:/);
  assert.match(atmo, /if _explicit_weather_override or not _explicit_condition_id\.is_empty\(\):\s*\n\t\treturn resolved_base/);
  assert.match(atmo, /if _is_volcanic_ash_biome_context\(\) and \(resolved_base in ASHFALL_INCLEMENT_WEATHERS\):\s*\n\t\treturn "ashfall"/);
  assert.match(atmo, /func set_biome_context\(ctx:\s*Dictionary\)/);

  // Also ensure native fog resets cleanly back to non-ashfall defaults when leaving ashfall
  assert.match(atmo, /_native_valley_fog_material\.height_falloff\s*=\s*0\.32/);
  assert.match(atmo, /_native_valley_fog_material\.emission\s*=\s*Color\(0\.0,\s*0\.0,\s*0\.0,\s*1\.0\)/);

  // Mirror the GDScript bias predicate and verify decision table across biomes/overrides
  const inclementSet = new Set(['overcast', 'rain', 'storm', 'snow', 'valley_mist']);
  const volcanicBiomes = new Set(['volcanic_ash']);
  const volcanicSubBiomes = new Set(['cinder_charred_thicket']);
  function simBias({ base, biomeId = '', subBiomeId = '', explicitWeather = false, explicitCond = '' }) {
    if (base === 'ashfall') return 'ashfall';
    if (explicitWeather || explicitCond !== '') return base;
    if ((volcanicBiomes.has(biomeId) || volcanicSubBiomes.has(subBiomeId)) && inclementSet.has(base)) {
      return 'ashfall';
    }
    return base;
  }

  assert.equal(simBias({ base: 'clear', biomeId: 'volcanic_ash', subBiomeId: 'cinder_charred_thicket' }), 'clear');
  assert.equal(simBias({ base: 'rain', subBiomeId: 'cinder_charred_thicket' }), 'ashfall');
  assert.equal(simBias({ base: 'storm', biomeId: 'volcanic_ash' }), 'ashfall');
  assert.equal(simBias({ base: 'overcast', biomeId: 'volcanic_ash' }), 'ashfall');
  assert.equal(simBias({ base: 'valley_mist', subBiomeId: 'cinder_charred_thicket' }), 'ashfall');
  assert.equal(simBias({ base: 'rain', biomeId: 'emerald_forest', subBiomeId: 'ancient_dense_pinewood' }), 'rain');
  assert.equal(simBias({ base: 'rain', subBiomeId: 'cinder_charred_thicket', explicitWeather: true }), 'rain');
  assert.equal(simBias({ base: 'rain', subBiomeId: 'cinder_charred_thicket', explicitCond: 'rain' }), 'rain');
  assert.equal(simBias({ base: 'ashfall', biomeId: 'coastal_harbor' }), 'ashfall');
});

test('seed_lighting_frame.gd handles ashfall cleanly without altering non-ashfall frames or the 12 SUB_BIOME_LIGHTING_MOODS', () => {
  const lf = fs.readFileSync(LIGHTING_PATH, 'utf8');
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  // Constant matches live w16_volcanic_ashfall_curtain.js
  const idMatch = lf.match(/const ASHFALL_WEATHER_CURTAIN_ASSET_ID:\s*String\s*=\s*"([^"]+)"/);
  assert.ok(idMatch, 'Missing ASHFALL_WEATHER_CURTAIN_ASSET_ID in seed_lighting_frame.gd');
  assert.equal(idMatch[1], ASHFALL_ENTRY_ID);

  // normalize_weather_id recognizes ashfall without disturbing ash_storm or integer mappings
  const normFn = extractSection(lf, 'static func normalize_weather_id(', '\n\nstatic func normalize_anomalous_mode(');
  assert.match(normFn, /"ash_storm", "ashstorm", "ash":\s*\n\t\t\treturn "ash_storm"/);
  assert.match(normFn, /"ashfall", "volcanic_ashfall", "volcanic_cinder_ashfall":\s*\n\t\t\treturn "ashfall"/);

  // Daytime ashfall mood: darkened basalt-ash zenith, warm ember rim bounce, no highlight blowout, matching w16 fog
  const ashDayBlock = extractSection(lf, 'if weather_id == "ashfall":', '# Weather-driven volumetric fog density:');
  assert.match(ashDayBlock, /sun_energy\s*=\s*minf\(sun_energy \* 0\.78,\s*0\.92\)/);
  assert.match(ashDayBlock, /glow_intensity\s*=\s*minf\(glow_intensity,\s*0\.32\)/);
  assert.match(ashDayBlock, /vf_emission_energy\s*=\s*0\.06/);
  assert.match(ashDayBlock, /vf_anisotropy\s*=\s*0\.44/);
  assertColorApprox(extractConstColor(ashDayBlock.replace('vf_albedo = ', '"vf_albedo": '), 'vf_albedo'), ASHFALL_PROFILE.volumetricFog.albedo, 'lf.vf_albedo');
  assertColorApprox(extractConstColor(ashDayBlock.replace('vf_emission = ', '"vf_emission": '), 'vf_emission'), ASHFALL_PROFILE.volumetricFog.emission, 'lf.vf_emission');
  assert.match(ashDayBlock, /sky_top\s*=\s*sky_top\.lerp\(Color\(0\.188,\s*0\.161,\s*0\.153,\s*1\.0\),\s*0\.62\)/);
  assert.match(ashDayBlock, /ambient_color\s*=\s*ambient_color\.lerp\(Color\(0\.56,\s*0\.34,\s*0\.22,\s*1\.0\),\s*0\.38\)/);

  // Moderate ashfall fog density clamped cleanly within [VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX]
  assert.match(lf, /elif weather_id == "ashfall":\s*\n\t\t\t\tbase_vf_density = maxf\(base_vf_density, 0\.0064\)\s*\n\t\t\t\tweather_vf_mult = maxf\(weather_vf_mult, 1\.08\)/);

  // Nighttime ashfall handling preserves readability & bounded fog
  const nightSection = extractSection(lf, 'if is_night and not anomalous_active:', '# Apply BiomeAtmosphere');
  assert.match(nightSection, /if weather_id == "ashfall":/);
  assert.match(nightSection, /vf_emission_energy\s*=\s*0\.05/);

  // weather_curtain_id only attached when non-empty, and cleared/propagated on weather updates
  assert.match(lf, /if not weather_curtain_id\.is_empty\(\):\s*\n\t\t\(frame\["metrics"\] as Dictionary\)\["weather_curtain_id"\] = weather_curtain_id\s*\n\t\t\(frame\["intent"\] as Dictionary\)\["weather_curtain_id"\] = weather_curtain_id/);
  assert.match(lf, /merged\.erase\("weather_curtain_id"\)/);
  assert.match(lf, /"weather_curtain_id",/);

  // All 12 SUB_BIOME_LIGHTING_MOODS preserved verbatim
  const expectedSubBiomes = Object.keys(rules.sub_biomes);
  assert.equal(expectedSubBiomes.length, 12);
  const moodsBlock = extractSection(lf, 'const SUB_BIOME_LIGHTING_MOODS: Dictionary = {', '\n}\n\n\n## Resolve sub-biome');
  for (const sbId of expectedSubBiomes) {
    assert.ok(moodsBlock.includes(`"${sbId}":`), `SUB_BIOME_LIGHTING_MOODS missing ${sbId}`);
  }
  assert.match(lf, /func resolve_sub_biome_lighting_mood\(biome_atmo:\s*Dictionary\)/);
  assert.match(lf, /merged\["biome_atmo"\]\s*=/);
});

test('GDScript and test files pass hygiene, delimiter balance, preload, and safety checks', () => {
  for (const filePath of [ATMO_PATH, LIGHTING_PATH, TEST_SELF_PATH]) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath);

    assert.equal(content.includes(' \u00b7 '), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(content), false, `${rel} must not contain Unicode emoji`);

    if (filePath.endsWith('.gd')) {
      assert.equal(
        /:\s*ParticleProcessMaterial\b|ParticleProcessMaterial\.new\(/.test(content),
        false,
        `${rel} must not use ParticleProcessMaterial`
      );
      assert.equal(
        /:\s*Seed[A-Za-z0-9_]*Node\b/.test(content),
        false,
        `${rel} must not declare static Seed*Node types`
      );

      const stripped = stripCommentsAndStringsForBraces(content);
      const opens = { '(': 0, '{': 0, '[': 0 };
      const closes = { ')': '(', '}': '{', ']': '[' };
      for (const ch of stripped) {
        if (Object.hasOwn(opens, ch)) opens[ch]++;
        else if (Object.hasOwn(closes, ch)) opens[closes[ch]]--;
        for (const k of ['(', '{', '[']) {
          assert.ok(opens[k] >= 0, `${rel} has unbalanced closing delimiter for "${k}"`);
        }
      }
      assert.equal(opens['('], 0, `${rel} has unbalanced parentheses`);
      assert.equal(opens['{'], 0, `${rel} has unbalanced braces`);
      assert.equal(opens['['], 0, `${rel} has unbalanced brackets`);

      const resMatches = content.matchAll(/(?:preload|load)\(\s*"(res:\/\/[^"]+)"\s*\)/g);
      for (const match of resMatches) {
        const diskPath = path.join(REPO_ROOT, 'godot', match[1].slice('res://'.length));
        assert.ok(fs.existsSync(diskPath), `${rel} references missing resource: ${match[1]}`);
      }
    }
  }
});
