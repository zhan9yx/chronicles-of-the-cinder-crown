import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { WorldClock } from '../src/time/WorldClock.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { surfaceFrame, projectAtmosphereInputs } from '../src/core/asset_runtime/SurfaceFrame.js';
import { SHADER_QUALITY_TIERS, ShaderCompileThrashGuard } from '../src/engine/ShaderQuality.js';
import * as SkyModule from '../src/engine/CelestialSkyAndAuroraDome3D.js';
import { CelestialSkyAndAuroraDome3D } from '../src/engine/CelestialSkyAndAuroraDome3D.js';

const WORLD_ID = 'world_turn23_sky_inputs';
const DERIVATIVE_RE = /\b(?:dFdx|dFdy|fwidth)\s*\(/;
const DAY_LOW_SUN = Object.freeze(unitVec3(0.55, 0.35, 0.7582875444));
const HIGH_SUN = Object.freeze(unitVec3(0.0, 0.85, 0.5267826876));
const NIGHT_SUN = Object.freeze(unitVec3(0.0, -0.5, 0.8660254038));

const ALL_CAPS_TRUE = Object.freeze({
  standardDerivatives: true,
  contextLost: false,
  atmosphere_thermal_uniform: true,
  sky_cloud_wind_vector: true,
  sky_dome_secondary_rainbow_toggle: true,
  volumetric_curtain_shader_tier: true,
});

function unitVec3(x, y, z) {
  const len = Math.hypot(x, y, z);
  return { x: x / len, y: y / len, z: z / len };
}

function near(a, b, eps = 1e-6, label = '') {
  assert.ok(Math.abs(a - b) <= eps, `${label ? `${label}: ` : ''}${a} != ${b} (eps=${eps})`);
}

function assertDeepFrozen(value, seen = new Set()) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  if (seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, 'expected value to be frozen');
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.prototype.hasOwnProperty.call(desc, 'value')) {
      assertDeepFrozen(desc.value, seen);
    }
  }
}

function makeSf({
  tick = 1,
  simMs = 10000,
  hour = 15,
  paused = false,
  tier = 'HIGH',
  sunDirection = DAY_LOW_SUN,
  weather = 'clear',
  shelter = 0,
  wind = { x: 6, z: -8 },
} = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * 3600) });
  const frame = readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick, simMs, round: 0, paused });
  assert.notEqual(frame.ok, false);
  const sample = sampleEnvironment({
    position: { x: 0, y: 2, z: 0 },
    climate01: 0.5,
    hour,
    weather,
    shelter,
    wind,
    heatSources: [],
  });
  assert.notEqual(sample.ok, false);
  const sf = surfaceFrame({ frame, sample, tier, sunDirection });
  assert.notEqual(sf.ok, false);
  return sf;
}

function projectSky(sf, options) {
  const proj = projectAtmosphereInputs(sf, options);
  assert.equal(proj.ok, true);
  return proj.sky;
}

function cloneSky(sky) {
  return {
    ...sky,
    sunDirection: { ...sky.sunDirection },
    cloudWind: { ...sky.cloudWind, direction: { ...sky.cloudWind.direction } },
    secondaryRainbow: { ...sky.secondaryRainbow },
  };
}

function probeRayAtAntiSolarAngle(sunN, targetCos) {
  const anti = new THREE.Vector3(-sunN.x, -sunN.y, -sunN.z).normalize();
  const upRef = new THREE.Vector3(0, 1, 0);
  const tangent = upRef.clone().addScaledVector(anti, -upRef.dot(anti)).normalize();
  const sinT = Math.sqrt(Math.max(0, 1 - targetCos * targetCos));
  return anti.clone().multiplyScalar(targetCos).addScaledVector(tangent, sinT).normalize();
}

/* ============================================================================
 * Minimal GLSL-subset interpreter (no eval / new Function) that executes the
 * actual extracted snippets from `sky.mesh.material.fragmentShader` against
 * live `sky.mesh.material.uniforms` values.
 * ========================================================================== */

const isVec = (v) => Array.isArray(v);
const toArray = (v, n) => (isVec(v) ? v : Array(n).fill(v));
const binOp = (a, b, fn) => {
  if (!isVec(a) && !isVec(b)) return fn(a, b);
  const n = isVec(a) ? a.length : b.length;
  const aa = toArray(a, n);
  const bb = toArray(b, n);
  const out = new Array(n);
  for (let i = 0; i < n; i += 1) out[i] = fn(aa[i], bb[i]);
  return out;
};
const unOp = (a, fn) => (isVec(a) ? a.map(fn) : fn(a));
const glslClamp = (x, lo, hi) => binOp(binOp(x, lo, Math.max), hi, Math.min);
const glslSmoothstep = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const glslDot = (a, b) => a.reduce((acc, v, i) => acc + v * b[i], 0);
const glslFract = (x) => x - Math.floor(x);
const glslSkyHash21 = (p) => {
  let p3 = [p[0], p[1], p[0]].map((v, i) => glslFract(v * [0.1031, 0.1030, 0.0973][i]));
  const d = p3[0] * (p3[1] + 33.33) + p3[1] * (p3[2] + 33.33) + p3[2] * (p3[0] + 33.33);
  p3 = p3.map((v) => v + d);
  return glslFract((p3[0] + p3[1]) * p3[2]);
};
const glslSkyNoise2 = (p) => {
  const ix = Math.floor(p[0]);
  const iy = Math.floor(p[1]);
  let fx = p[0] - ix;
  let fy = p[1] - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = glslSkyHash21([ix, iy]);
  const b = glslSkyHash21([ix + 1, iy]);
  const c = glslSkyHash21([ix, iy + 1]);
  const d = glslSkyHash21([ix + 1, iy + 1]);
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
};

function tokenizeGlsl(src) {
  const stripped = src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const tokens = [];
  let i = 0;
  while (i < stripped.length) {
    const ch = stripped[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    const two = stripped.slice(i, i + 2);
    if (two === '&&' || two === '||' || two === '>=' || two === '<=' || two === '==' || two === '!=' || two === '+=') {
      tokens.push({ t: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/><=(){}[],;.?'.includes(ch) || ch === ':') {
      tokens.push({ t: 'p', v: ch });
      i += 1;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const m = /^[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(stripped.slice(i));
      tokens.push({ t: 'num', v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(stripped.slice(i));
      tokens.push({ t: 'id', v: m[0] });
      i += m[0].length;
      continue;
    }
    throw new Error(`unexpected GLSL char: ${ch}`);
  }
  return tokens;
}

function evalGlslBlock(src, initialEnv, extraFns = {}) {
  const tokens = tokenizeGlsl(src);
  let pos = 0;
  const env = { ...initialEnv };
  const peek = () => tokens[pos] || null;
  const eat = (v) => {
    const tok = tokens[pos];
    if (!tok || (v !== undefined && tok.v !== v)) {
      throw new Error(`expected ${v}, got ${tok ? tok.v : 'EOF'} at ${pos}`);
    }
    pos += 1;
    return tok;
  };
  const fns = {
    vec2: (...args) => {
      const flat = args.flatMap((a) => (isVec(a) ? a : [a]));
      return flat.length === 1 ? [flat[0], flat[0]] : [flat[0], flat[1]];
    },
    vec3: (...args) => {
      const flat = args.flatMap((a) => (isVec(a) ? a : [a]));
      return flat.length === 1 ? [flat[0], flat[0], flat[0]] : [flat[0], flat[1], flat[2]];
    },
    clamp: glslClamp,
    smoothstep: glslSmoothstep,
    dot: glslDot,
    cos: (a) => unOp(a, Math.cos),
    max: (a, b) => binOp(a, b, Math.max),
    min: (a, b) => binOp(a, b, Math.min),
    skyNoise2: glslSkyNoise2,
    ...extraFns,
  };
  const TYPES = new Set(['float', 'vec2', 'vec3', 'int', 'bool']);
  const SWIZZLE = { x: 0, y: 1, z: 2, w: 3 };

  function parsePrimary() {
    const tok = peek();
    if (tok.v === '(') {
      eat('(');
      const val = parseExpr();
      eat(')');
      return val;
    }
    if (tok.t === 'num') {
      pos += 1;
      return tok.v;
    }
    if (tok.t === 'id') {
      pos += 1;
      if (peek()?.v === '(') {
        eat('(');
        const args = [];
        if (peek()?.v !== ')') {
          args.push(parseExpr());
          while (peek()?.v === ',') {
            eat(',');
            args.push(parseExpr());
          }
        }
        eat(')');
        if (!fns[tok.v]) throw new Error(`unknown GLSL fn: ${tok.v}`);
        return fns[tok.v](...args);
      }
      if (!(tok.v in env)) throw new Error(`unknown GLSL var: ${tok.v}`);
      return env[tok.v];
    }
    throw new Error(`unexpected token in primary: ${tok?.v}`);
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek()?.v === '.') {
      eat('.');
      const sw = eat().v;
      if (sw.length === 1) {
        val = val[SWIZZLE[sw]];
      } else {
        val = [...sw].map((c) => val[SWIZZLE[c]]);
      }
    }
    return val;
  }

  function parseUnary() {
    if (peek()?.v === '-') {
      eat('-');
      return unOp(parseUnary(), (v) => -v);
    }
    if (peek()?.v === '+') {
      eat('+');
      return parseUnary();
    }
    return parsePostfix();
  }

  function parseMul() {
    let left = parseUnary();
    while (peek()?.v === '*' || peek()?.v === '/') {
      const op = eat().v;
      const right = parseUnary();
      left = op === '*' ? binOp(left, right, (a, b) => a * b) : binOp(left, right, (a, b) => a / b);
    }
    return left;
  }

  function parseAdd() {
    let left = parseMul();
    while (peek()?.v === '+' || peek()?.v === '-') {
      const op = eat().v;
      const right = parseMul();
      left = op === '+' ? binOp(left, right, (a, b) => a + b) : binOp(left, right, (a, b) => a - b);
    }
    return left;
  }

  function parseRel() {
    let left = parseAdd();
    while (peek() && ['>', '<', '>=', '<=', '==', '!='].includes(peek().v)) {
      const op = eat().v;
      const right = parseAdd();
      if (op === '>') left = left > right;
      else if (op === '<') left = left < right;
      else if (op === '>=') left = left >= right;
      else if (op === '<=') left = left <= right;
      else if (op === '==') left = left === right;
      else left = left !== right;
    }
    return left;
  }

  function parseAnd() {
    let left = parseRel();
    while (peek()?.v === '&&') {
      eat('&&');
      const right = parseRel();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  function parseExpr() {
    const cond = parseAnd();
    if (peek()?.v === '?') {
      eat('?');
      const a = parseExpr();
      eat(':');
      const b = parseExpr();
      return cond ? a : b;
    }
    return cond;
  }

  function skipStmt() {
    if (peek()?.v === '{') {
      let depth = 0;
      do {
        const tok = eat();
        if (tok.v === '{') depth += 1;
        else if (tok.v === '}') depth -= 1;
      } while (depth > 0);
      return;
    }
    while (peek() && peek().v !== ';') pos += 1;
    if (peek()?.v === ';') pos += 1;
  }

  function execStmt() {
    const tok = peek();
    if (!tok) return;
    if (tok.v === '{') {
      eat('{');
      while (peek() && peek().v !== '}') execStmt();
      eat('}');
      return;
    }
    if (tok.t === 'id' && tok.v === 'if') {
      eat('if');
      eat('(');
      const cond = Boolean(parseExpr());
      eat(')');
      if (cond) {
        execStmt();
        if (peek()?.v === 'else') {
          eat('else');
          skipStmt();
        }
      } else {
        skipStmt();
        if (peek()?.v === 'else') {
          eat('else');
          execStmt();
        }
      }
      return;
    }
    if (tok.t === 'id' && TYPES.has(tok.v)) {
      const ty = eat().v;
      const name = eat().v;
      if (peek()?.v === '=') {
        eat('=');
        const val = parseExpr();
        env[name] = isVec(val) ? val.slice() : val;
      } else {
        env[name] = ty === 'vec2' ? [0, 0] : ty === 'vec3' ? [0, 0, 0] : 0;
      }
      eat(';');
      return;
    }
    const name = eat().v;
    const op = eat().v;
    const val = parseExpr();
    eat(';');
    if (op === '=') env[name] = isVec(val) ? val.slice() : val;
    else if (op === '+=') env[name] = binOp(env[name], val, (a, b) => a + b);
    else throw new Error(`unsupported assign op: ${op}`);
  }

  while (pos < tokens.length) execStmt();
  return env;
}

function extractBalancedIfBlock(source, anchor) {
  const start = source.indexOf(anchor);
  assert.ok(start >= 0, `missing GLSL anchor: ${anchor}`);
  const braceStart = source.indexOf('{', start);
  assert.ok(braceStart >= 0, `missing opening brace for: ${anchor}`);
  let depth = 0;
  for (let i = braceStart; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`unbalanced brace for: ${anchor}`);
}

function extractRange(source, startMarker, endMarker) {
  const s = source.indexOf(startMarker);
  assert.ok(s >= 0, `missing start marker: ${startMarker}`);
  const e = source.indexOf(endMarker, s);
  assert.ok(e > s, `missing end marker: ${endMarker}`);
  return source.slice(s, e);
}

function uniformsToGlslEnv(uniforms) {
  return {
    uTime: uniforms.uTime.value,
    uSunshowerRainbowStrength: uniforms.uSunshowerRainbowStrength.value,
    uCloudWindEnabled: uniforms.uCloudWindEnabled.value,
    uCloudWindOffset: [uniforms.uCloudWindOffset.value.x, uniforms.uCloudWindOffset.value.y],
    uSecondaryRainbowScale: uniforms.uSecondaryRainbowScale.value,
  };
}

function evalRainbowShader(mat, dirVec, sunVec, { hazeHeight = 0.185, horizonClearance = 0.9 } = {}) {
  const block = extractBalancedIfBlock(
    mat.fragmentShader,
    'if ( uSunshowerRainbowStrength > 0.008 && elev > 0.004 && sunN.y > 0.0 && sunN.y < 0.6692 )'
  );
  const env = evalGlslBlock(block, {
    ...uniformsToGlslEnv(mat.uniforms),
    dir: [dirVec.x, dirVec.y, dirVec.z],
    sunN: [sunVec.x, sunVec.y, sunVec.z],
    elev: dirVec.y,
    hazeHeight,
    horizonClearance,
    skyCol: [0, 0, 0],
  });
  return env.skyCol;
}

function evalCloudDecksShader(mat, dirVec) {
  const fs = mat.fragmentShader;
  const cirrusSnippet = extractRange(fs, 'vec2 cirrusProj = dir.xz / ( dir.y + 0.34 );', 'float cStreak =');
  const cloudSnippet = extractRange(fs, 'vec2 cloudProj = dir.xz / ( dir.y + 0.25 );', 'float cFbm =');
  const stormSnippet = extractRange(fs, 'vec2 domeProj = dir.xz / ( dir.y + 0.24 ) * 1.16;', 'float warpField =');
  const base = {
    ...uniformsToGlslEnv(mat.uniforms),
    dir: [dirVec.x, dirVec.y, dirVec.z],
  };
  let cirrusWarpSample = null;
  const cirrusEnv = evalGlslBlock(cirrusSnippet, base, {
    skyNoise2: (p) => {
      cirrusWarpSample = p.slice();
      return glslSkyNoise2(p);
    },
  });
  const cloudEnv = evalGlslBlock(cloudSnippet, base);
  const stormEnv = evalGlslBlock(stormSnippet, base);
  return {
    cirrusProj: cirrusEnv.cirrusProj,
    cirrusUv: cirrusEnv.cirrusUv,
    cirrusWarpSample,
    cirrusWarp: cirrusEnv.cWarp,
    cloudProj: cloudEnv.cloudProj,
    cloudUv: cloudEnv.cloudUv,
    domeProj: stormEnv.domeProj,
    windPrimary: stormEnv.windPrimary,
    windSecondary: stormEnv.windSecondary,
  };
}

test('module exports stay closed with zero new named exports and legacy defaults hold', (t) => {
  assert.deepEqual(Object.keys(SkyModule).sort(), [
    'CELESTIAL_V18_SKY_PRESETS_12',
    'CelestialSkyAndAuroraDome3D',
    'buildCelestialSkyVaultBufferGeometry',
    'computeHorizonHazeHeightForAtmosphere',
    'default',
  ]);

  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());

  const mat = sky.mesh.material;
  assert.equal(mat, sky._material);
  assert.equal(mat.isShaderMaterial, true);
  assert.equal(mat.uniforms, sky.uniforms);
  assert.equal(DERIVATIVE_RE.test(mat.fragmentShader), false);

  // Balanced braces in vertex and fragment shaders
  for (const [label, src] of [
    ['vertex', mat.vertexShader],
    ['fragment', mat.fragmentShader],
  ]) {
    let depth = 0;
    for (let i = 0; i < src.length; i += 1) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') depth -= 1;
      assert.ok(depth >= 0, `${label} brace underflow at ${i}`);
    }
    assert.equal(depth, 0, `${label} unbalanced braces`);
  }

  // Exact legacy defaults
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(sky.uniforms.uCloudWindOffset.value.x, 0);
  assert.equal(sky.uniforms.uCloudWindOffset.value.y, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);

  // Every new uniform is declared once and used in live shader expressions
  assert.equal(mat.fragmentShader.match(/\buniform\s+float\s+uCloudWindEnabled\b/g)?.length, 1);
  assert.equal(mat.fragmentShader.match(/\buniform\s+vec2\s+uCloudWindOffset\b/g)?.length, 1);
  assert.equal(mat.fragmentShader.match(/\buniform\s+float\s+uSecondaryRainbowScale\b/g)?.length, 1);

  const caps1 = sky.getCapabilities();
  const caps2 = sky.getCapabilities();
  assert.equal(caps1, caps2, 'cached capability readback avoids allocation');
  assertDeepFrozen(caps1);
  assert.deepEqual(caps1, {
    sky_cloud_wind_vector: true,
    sky_dome_secondary_rainbow_toggle: true,
    standardDerivatives: true,
    contextLost: false,
    hasMaterial: true,
    disposed: false,
    contextGeneration: 0,
    reasons: {
      sky_cloud_wind_vector: 'ready',
      sky_dome_secondary_rainbow_toggle: 'ready',
    },
    uniforms: {
      uCloudWindEnabled: true,
      uCloudWindOffset: true,
      uSecondaryRainbowScale: true,
    },
  });
  assert.deepEqual(sky.getCapabilityGaps(), []);
  assert.equal(Object.isFrozen(sky.getCapabilityGaps()), true);

  // Default projection (features omitted) does not mutate uniforms or apply overrides
  const sf = makeSf({ tick: 2, simMs: 12000, wind: { x: 8, z: -4 } });
  const defaultSky = projectSky(sf, { capabilities: ALL_CAPS_TRUE });
  const res = sky.applySkyInputs(defaultSky);
  assertDeepFrozen(res);
  assert.equal(res.ok, true);
  assert.equal(res.applied, false);
  assert.equal(res.reverted, false);
  assert.deepEqual(res.items, [
    { id: 'sky_cloud_wind_vector', enabled: false, applied: false, reason: 'disabled_by_option' },
    {
      id: 'sky_dome_secondary_rainbow_toggle',
      enabled: false,
      applied: false,
      reason: 'disabled_by_option',
    },
  ]);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(sky.uniforms.uCloudWindOffset.value.x, 0);
  assert.equal(sky.uniforms.uCloudWindOffset.value.y, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);

  // Executed cloud shader matches exact legacy uTime drift when disabled
  sky.uniforms.uTime.value = 12;
  const probe = new THREE.Vector3(0.3, 0.6, -0.4).normalize();
  const legacyDecks = evalCloudDecksShader(mat, probe);
  near(legacyDecks.cloudUv[0], legacyDecks.cloudProj[0] * 1.28 + 12 * 0.011);
  near(legacyDecks.cloudUv[1], legacyDecks.cloudProj[1] * 1.28 + 12 * 0.0055);
  near(legacyDecks.cirrusWarpSample[0], legacyDecks.cirrusProj[0] * 1.1 + 12 * 0.004);
  near(legacyDecks.cirrusWarpSample[1], legacyDecks.cirrusProj[1] * 1.1);
  near(legacyDecks.windPrimary[0], 12 * 0.022);
  near(legacyDecks.windPrimary[1], -12 * 0.014);
  near(legacyDecks.windSecondary[0], -12 * 0.015);
  near(legacyDecks.windSecondary[1], 12 * 0.019);

  // clearSkyInputs on untouched dome is a clean no-op
  const cleared = sky.clearSkyInputs();
  assert.equal(cleared.ok, true);
  assert.equal(cleared.applied, false);
  assert.equal(cleared.reverted, false);
});

test('exemplar: cloud wind advects all 3 shader decks in world XZ, reverses on headwind, holds calm/pause, and ignores camera motion', (t) => {
  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());
  const mat = sky.mesh.material;
  const windOpts = {
    features: { sky_cloud_wind_vector: true },
    capabilities: ALL_CAPS_TRUE,
  };

  // Forward wind (+6, -8) at t=10s and t=20s
  const sf10 = makeSf({ tick: 1, simMs: 10000, wind: { x: 6, z: -8 } });
  const sf20 = makeSf({ tick: 2, simMs: 20000, wind: { x: 6, z: -8 } });
  const r10 = sky.applySkyInputs(projectSky(sf10, windOpts));
  assert.equal(r10.ok, true);
  assert.equal(r10.applied, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 1);
  near(sky.uniforms.uCloudWindOffset.value.x, 6 * 0.002 * 10);
  near(sky.uniforms.uCloudWindOffset.value.y, -8 * 0.002 * 10);

  // Changing uTime without changing applySkyInputs must not double-integrate enabled cloud decks
  const probe = new THREE.Vector3(0.25, 0.72, -0.31).normalize();
  sky.uniforms.uTime.value = 10;
  const decks10A = evalCloudDecksShader(mat, probe);
  sky.uniforms.uTime.value = 9999;
  const decks10B = evalCloudDecksShader(mat, probe);
  assert.deepEqual(decks10B, decks10A);

  const r20 = sky.applySkyInputs(projectSky(sf20, windOpts));
  assert.equal(r20.ok, true);
  assert.equal(r20.applied, true);
  near(sky.uniforms.uCloudWindOffset.value.x, 0.24);
  near(sky.uniforms.uCloudWindOffset.value.y, -0.32);
  const decks20 = evalCloudDecksShader(mat, probe);

  // Cloud feature moves physically along +wind (+0.12, -0.16), so sampled UV shifts by (-0.12, +0.16)
  const dx = decks20.cloudUv[0] - decks10A.cloudUv[0];
  const dz = decks20.cloudUv[1] - decks10A.cloudUv[1];
  near(dx, -0.12 * 1.28);
  near(dz, 0.16 * 1.28);
  near(decks20.cirrusWarpSample[0] - decks10A.cirrusWarpSample[0], -0.12 * 0.55 * 1.1);
  near(decks20.cirrusWarpSample[1] - decks10A.cirrusWarpSample[1], 0.16 * 0.55 * 1.1);
  near(decks20.windPrimary[0] - decks10A.windPrimary[0], -0.12 * 1.16 * 0.85);
  near(decks20.windPrimary[1] - decks10A.windPrimary[1], 0.16 * 1.16 * 0.85);
  near(decks20.windSecondary[0] - decks10A.windSecondary[0], -0.12 * 1.16 * 1.72);
  near(decks20.windSecondary[1] - decks10A.windSecondary[1], 0.16 * 1.16 * 1.72);

  // Reverse wind (-6, +8) flips cloud offset and UV displacement across all 3 decks
  const sfRev20 = makeSf({ tick: 3, simMs: 20000, wind: { x: -6, z: 8 } });
  const rRev = sky.applySkyInputs(projectSky(sfRev20, windOpts));
  assert.equal(rRev.ok, true);
  assert.equal(rRev.applied, true);
  near(sky.uniforms.uCloudWindOffset.value.x, -0.24);
  near(sky.uniforms.uCloudWindOffset.value.y, 0.32);
  const decksRev20 = evalCloudDecksShader(mat, probe);
  const baseProjUv = [decks20.cloudProj[0] * 1.28, decks20.cloudProj[1] * 1.28];
  near(decksRev20.cloudUv[0] - baseProjUv[0], -(decks20.cloudUv[0] - baseProjUv[0]));
  near(decksRev20.cloudUv[1] - baseProjUv[1], -(decks20.cloudUv[1] - baseProjUv[1]));
  near(decksRev20.windPrimary[0], -decks20.windPrimary[0]);
  near(decksRev20.windPrimary[1], -decks20.windPrimary[1]);
  near(decksRev20.windSecondary[0], -decks20.windSecondary[0]);
  near(decksRev20.windSecondary[1], -decks20.windSecondary[1]);
  const snap = sky.getUniformSnapshot();
  assert.equal(snap.cloudWindEnabled, true);
  assert.equal(snap.cloudWindSeconds, 20);
  near(snap.cloudWindOffset.x, -0.24);
  near(snap.cloudWindOffset.z, 0.32);

  // Paused tick (advancing tick with same seconds) holds offset frozen
  const sfPaused = makeSf({ tick: 4, simMs: 20000, paused: true, wind: { x: -6, z: 8 } });
  const rPaused = sky.applySkyInputs(projectSky(sfPaused, windOpts));
  assert.equal(rPaused.ok, true);
  assert.equal(rPaused.applied, false);
  assert.equal(rPaused.tick, 4);
  assert.equal(rPaused.items[0].applied, true);
  near(sky.uniforms.uCloudWindOffset.value.x, -0.24);
  near(sky.uniforms.uCloudWindOffset.value.y, 0.32);

  // Camera movement and rotation never alter dome orientation or world XZ wind offset
  const camA = new THREE.PerspectiveCamera(60, 16 / 9, 0.5, 2600);
  camA.position.set(0, 6, 0);
  sky.applySurfaceFrame(sfRev20, { anchorPos: camA.position, camera: camA });
  const offCamA = sky.uniforms.uCloudWindOffset.value.clone();
  const camB = new THREE.PerspectiveCamera(60, 16 / 9, 0.5, 2600);
  camB.position.set(-540, 128, 910);
  camB.rotation.set(0.4, 2.3, -0.15);
  camB.updateMatrixWorld();
  sky.applySurfaceFrame(sfRev20, { anchorPos: camB.position, camera: camB });
  sky.applySkyInputs(projectSky(sfRev20, windOpts));
  assert.equal(sky.uniforms.uCloudWindOffset.value.x, offCamA.x);
  assert.equal(sky.uniforms.uCloudWindOffset.value.y, offCamA.y);
  assert.deepEqual(sky.mesh.quaternion.toArray(), [0, 0, 0, 1]);

  // Calm wind stays at exact zero across advancing seconds (no legacy drift)
  const sfCalm1 = makeSf({ tick: 5, simMs: 10000, wind: { x: 0, z: 0 } });
  const sfCalm2 = makeSf({ tick: 6, simMs: 50000, wind: { x: 1e-6, z: -1e-6 } });
  const rCalm1 = sky.applySkyInputs(projectSky(sfCalm1, windOpts));
  assert.equal(rCalm1.ok, true);
  assert.equal(rCalm1.applied, true);
  assert.equal(rCalm1.cloudWind.calm, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 1);
  assert.equal(Object.is(sky.uniforms.uCloudWindOffset.value.x, 0), true);
  assert.equal(Object.is(sky.uniforms.uCloudWindOffset.value.y, 0), true);
  const calmDecks1 = evalCloudDecksShader(mat, probe);
  const rCalm2 = sky.applySkyInputs(projectSky(sfCalm2, windOpts));
  assert.equal(rCalm2.ok, true);
  assert.equal(rCalm2.applied, false);
  assert.equal(rCalm2.items[0].applied, true);
  assert.equal(rCalm2.cloudWind.seconds, 50);
  const calmDecks2 = evalCloudDecksShader(mat, probe);
  assert.deepEqual(calmDecks2, calmDecks1);

  // Deterministic rewind restores exact earlier offset
  const rRewind = sky.applySkyInputs(projectSky(sf10, windOpts));
  assert.equal(rRewind.ok, true);
  assert.equal(rRewind.applied, true);
  near(sky.uniforms.uCloudWindOffset.value.x, 0.12);
  near(sky.uniforms.uCloudWindOffset.value.y, -0.16);

  // Extreme finite wind and huge seconds clamp/wrap safely to Float32-finite values
  const sfHuge = makeSf({ tick: 7, simMs: 1000, wind: { x: 6e307, z: 8e307 } });
  const hugeSky = projectSky({ ...sfHuge, seconds: 1e37 }, windOpts);
  const rHuge = sky.applySkyInputs(hugeSky);
  assert.equal(rHuge.ok, true);
  assert.equal(rHuge.cloudWind.clamped, true);
  near(rHuge.cloudWind.x / Math.hypot(rHuge.cloudWind.x, rHuge.cloudWind.z), 0.6);
  near(rHuge.cloudWind.z / Math.hypot(rHuge.cloudWind.x, rHuge.cloudWind.z), 0.8);
  assert.equal(Number.isFinite(Math.fround(sky.uniforms.uCloudWindOffset.value.x)), true);
  assert.equal(Number.isFinite(Math.fround(sky.uniforms.uCloudWindOffset.value.y)), true);
  assert.ok(Math.abs(sky.uniforms.uCloudWindOffset.value.x) <= 2048);
  assert.ok(Math.abs(sky.uniforms.uCloudWindOffset.value.y) <= 2048);
});

test('exemplar: secondary rainbow toggles independently while preserving primary arc, tier caps, and weather/optical gates', (t) => {
  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());
  const mat = sky.mesh.material;

  const sf = makeSf({ tick: 1, simMs: 5000, tier: 'HIGH', sunDirection: DAY_LOW_SUN });
  sky.applySurfaceFrame(sf, {
    weatherId: 'summer_sunshower_rainbow_mist',
    rainbowArcStrength: 0.85,
  });
  const primaryUniformBefore = sky.uniforms.uSunshowerRainbowStrength.value;
  assert.ok(primaryUniformBefore > 0.1, `expected active primary rainbow, got ${primaryUniformBefore}`);

  const sunVec = sky.uniforms.uSunDir.value.clone();
  const dirPrimary = probeRayAtAntiSolarAngle(sunVec, 0.74314);
  const dirSecondary = probeRayAtAntiSolarAngle(sunVec, 0.62932);
  assert.ok(dirPrimary.y > 0.15 && dirSecondary.y > 0.15);

  const legacyPrimary = evalRainbowShader(mat, dirPrimary, sunVec);
  const legacySecondary = evalRainbowShader(mat, dirSecondary, sunVec);
  assert.ok(legacyPrimary[0] + legacyPrimary[1] + legacyPrimary[2] > 0.01);
  assert.ok(legacySecondary[0] + legacySecondary[1] + legacySecondary[2] > 0.004);

  // Explicitly disable secondary rainbow: primary stays bit-identical, secondary drops to zero
  const offRes = sky.applySkyInputs(
    projectSky(sf, {
      features: { sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
      secondaryRainbow: false,
    })
  );
  assert.equal(offRes.ok, true);
  assert.equal(offRes.applied, true);
  assert.deepEqual(offRes.items[1], {
    id: 'sky_dome_secondary_rainbow_toggle',
    enabled: true,
    applied: true,
    reason: 'applied',
  });
  assert.equal(offRes.secondaryRainbow.active, false);
  assert.equal(offRes.secondaryRainbow.scale, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0);
  assert.equal(sky.uniforms.uSunshowerRainbowStrength.value, primaryUniformBefore);
  assert.deepEqual(evalRainbowShader(mat, dirPrimary, sunVec), legacyPrimary);
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, sunVec), [0, 0, 0]);

  // Explicitly enable on HIGH: uses preset secondaryOpacityScale (0.36) while primary stays identical
  const onHighRes = sky.applySkyInputs(
    projectSky(sf, {
      features: { sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
      secondaryRainbow: true,
      configGeneration: 2,
    })
  );
  assert.equal(onHighRes.ok, true);
  assert.equal(onHighRes.applied, true);
  assert.equal(onHighRes.secondaryRainbow.active, true);
  assert.equal(onHighRes.secondaryRainbow.scale, 0.36);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.36);
  assert.equal(sky.uniforms.uSunshowerRainbowStrength.value, primaryUniformBefore);
  assert.deepEqual(evalRainbowShader(mat, dirPrimary, sunVec), legacyPrimary);
  const highSecondary = evalRainbowShader(mat, dirSecondary, sunVec);
  const ratio = 0.36 / 0.42;
  near(highSecondary[0], legacySecondary[0] * ratio, 1e-12);
  near(highSecondary[1], legacySecondary[1] * ratio, 1e-12);
  near(highSecondary[2], legacySecondary[2] * ratio, 1e-12);

  // Weather & optical constraints stay enforced even when secondaryRainbow is true on HIGH
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, new THREE.Vector3(HIGH_SUN.x, HIGH_SUN.y, HIGH_SUN.z)), [0, 0, 0]);
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, new THREE.Vector3(NIGHT_SUN.x, NIGHT_SUN.y, NIGHT_SUN.z)), [0, 0, 0]);
  const belowHorizon = new THREE.Vector3(dirSecondary.x, 0.0, dirSecondary.z).normalize();
  assert.deepEqual(evalRainbowShader(mat, belowHorizon, sunVec), [0, 0, 0]);
  sky.uniforms.uSunshowerRainbowStrength.value = 0;
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, sunVec), [0, 0, 0]);
  sky.uniforms.uSunshowerRainbowStrength.value = primaryUniformBefore;

  // MEDIUM tier gates off secondary arc even when requested true; primary arc still runs
  const onMedRes = sky.applySkyInputs(
    projectSky(sf, {
      features: { sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
      maxQualityTier: 'MEDIUM',
      secondaryRainbow: true,
    })
  );
  assert.equal(onMedRes.ok, true);
  assert.equal(onMedRes.applied, true);
  assert.deepEqual(onMedRes.items[1], {
    id: 'sky_dome_secondary_rainbow_toggle',
    enabled: true,
    applied: true,
    reason: 'disabled_by_tier',
  });
  assert.equal(onMedRes.secondaryRainbow.active, false);
  assert.equal(onMedRes.secondaryRainbow.allowedByTier, false);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0);
  assert.deepEqual(evalRainbowShader(mat, dirPrimary, sunVec), legacyPrimary);
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, sunVec), [0, 0, 0]);

  // Dome-local maxQualityTier and missing standardDerivatives also clamp secondary rainbow
  const cappedSky = new CelestialSkyAndAuroraDome3D({ maxQualityTier: 'MEDIUM' });
  const noDerivSky = new CelestialSkyAndAuroraDome3D({ capabilities: { standardDerivatives: false } });
  t.after(() => {
    cappedSky.dispose();
    noDerivSky.dispose();
  });
  const highReqSky = projectSky(sf, {
    features: { sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: true,
  });
  const capRes = cappedSky.applySkyInputs(highReqSky);
  assert.equal(capRes.tier, SHADER_QUALITY_TIERS.MEDIUM);
  assert.equal(capRes.secondaryRainbow.scale, 0);
  assert.equal(capRes.items[1].reason, 'disabled_by_tier');
  const ndRes = noDerivSky.applySkyInputs(highReqSky);
  assert.equal(ndRes.tier, SHADER_QUALITY_TIERS.LOW);
  assert.equal(ndRes.secondaryRainbow.scale, 0);
  assert.equal(ndRes.items[1].reason, 'disabled_by_tier');

  // Missing secondaryRainbow boolean keeps legacy 0.42 and reports missing_secondary_rainbow
  sky.applySkyInputs(highReqSky);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.36);
  const missingValRes = sky.applySkyInputs(
    projectSky(sf, {
      features: { sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
    })
  );
  assert.equal(missingValRes.ok, true);
  assert.equal(missingValRes.applied, true);
  assert.equal(missingValRes.reverted, true);
  assert.deepEqual(missingValRes.items[1], {
    id: 'sky_dome_secondary_rainbow_toggle',
    enabled: false,
    applied: false,
    reason: 'missing_secondary_rainbow',
  });
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.deepEqual(evalRainbowShader(mat, dirSecondary, sunVec), legacySecondary);
  assert.equal(sky.uniforms.uSunshowerRainbowStrength.value, primaryUniformBefore);
});

test('repeat dedup, zero extra clocks/RNG, zero shader recompile thrash, and revocation', (t) => {
  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());
  const mat = sky.mesh.material;
  const origUuid = mat.uuid;
  const origVersion = mat.version;
  const guard = new ShaderCompileThrashGuard({ throwOnViolation: true });
  guard.protectMaterial(mat);

  let setCalls = 0;
  const origSet = sky.uniforms.uCloudWindOffset.value.set.bind(sky.uniforms.uCloudWindOffset.value);
  sky.uniforms.uCloudWindOffset.value.set = (x, y) => {
    setCalls += 1;
    return origSet(x, y);
  };

  const origRandom = Math.random;
  const origDate = Date.now;
  const origPerf = performance.now;
  let randomCalls = 0;
  let dateCalls = 0;
  let perfCalls = 0;
  Math.random = () => {
    randomCalls += 1;
    return origRandom();
  };
  Date.now = () => {
    dateCalls += 1;
    return origDate();
  };
  performance.now = () => {
    perfCalls += 1;
    return origPerf.call(performance);
  };

  try {
    const sf = makeSf({ tick: 10, simMs: 8000, wind: { x: 4, z: 3 } });
    const inp = projectSky(sf, {
      features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
      secondaryRainbow: false,
    });

    guard.beginFrame(10);
    const r1 = sky.applySkyInputs(inp);
    const r2 = sky.applySkyInputs(inp);
    const r3 = sky.applySkyInputs(cloneSky(inp));
    const nullProto = Object.assign(Object.create(null), cloneSky(inp));
    const r4 = sky.applySkyInputs(nullProto);
    guard.endFrame();

    assert.equal(r1.ok, true);
    assert.equal(r1.applied, true);
    assert.equal(r1.reverted, false);
    assert.equal(r2.ok, true);
    assert.equal(r2.applied, false);
    assert.equal(r3, r2, 'structural clone reuses cached frozen dedup result');
    assert.equal(r4, r2, 'null-prototype clone reuses cached frozen dedup result');
    assert.equal(setCalls, 1, 'repeat frames perform zero uniform writes');

    // Same-tick config toggle is NOT wrongly deduplicated
    const inpFlip = projectSky(sf, {
      features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
      capabilities: ALL_CAPS_TRUE,
      secondaryRainbow: true,
    });
    guard.beginFrame(10);
    const rFlip = sky.applySkyInputs(inpFlip);
    guard.endFrame();
    assert.equal(rFlip.applied, true);
    assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.36);

    // Revoking both features via option restores legacy defaults
    const inpOff = projectSky(sf, { capabilities: ALL_CAPS_TRUE });
    guard.beginFrame(11);
    const rOff1 = sky.applySkyInputs(inpOff);
    const rOff2 = sky.applySkyInputs(inpOff);
    guard.endFrame();
    assert.equal(rOff1.ok, true);
    assert.equal(rOff1.applied, true);
    assert.equal(rOff1.reverted, true);
    assert.equal(rOff2.ok, true);
    assert.equal(rOff2.applied, false);
    assert.equal(rOff2.reverted, false);
    assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
    assert.equal(sky.uniforms.uCloudWindOffset.value.x, 0);
    assert.equal(sky.uniforms.uCloudWindOffset.value.y, 0);
    assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);
  } finally {
    Math.random = origRandom;
    Date.now = origDate;
    performance.now = origPerf;
  }

  assert.equal(randomCalls, 0);
  assert.equal(dateCalls, 0);
  assert.equal(perfCalls, 0);
  assert.equal(guard.perFrameDefineMutations, 0);
  assert.equal(guard.perFrameRecompiles, 0);
  assert.equal(sky.mesh.material.uuid, origUuid);
  assert.equal(sky.mesh.material.version, origVersion);
});

test('context loss, context rebuild, missing material, and partial capability readback', (t) => {
  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());

  const sf = makeSf({ tick: 5, simMs: 15000, wind: { x: 5, z: -5 } });
  const bothOn = projectSky(sf, {
    features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: false,
  });
  assert.equal(sky.applySkyInputs(bothOn).applied, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 1);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0);

  // Input-level context loss reverts active uniforms without permanently locking dome
  const inputLost = projectSky(sf, {
    features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
    capabilities: { ...ALL_CAPS_TRUE, contextLost: true },
    secondaryRainbow: true,
  });
  const rInputLost = sky.applySkyInputs(inputLost);
  assert.equal(rInputLost.ok, false);
  assert.equal(rInputLost.reason, 'context_lost');
  assert.equal(rInputLost.reverted, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal(sky.getCapabilities().contextLost, false);
  assert.equal(sky.applySkyInputs(bothOn).applied, true);

  // Dome-level context loss & restore rebuilds ShaderMaterial and defeats stale dedup
  const oldMat = sky._material;
  let oldMatDisposed = 0;
  oldMat.addEventListener('dispose', () => {
    oldMatDisposed += 1;
  });

  const lostRes = sky.onContextLost();
  assertDeepFrozen(lostRes);
  assert.equal(lostRes.ok, true);
  assert.equal(lostRes.contextLost, true);
  assert.equal(lostRes.reverted, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);
  assert.equal(sky.getCapabilities().contextLost, true);
  assert.equal(sky.getCapabilities().sky_cloud_wind_vector, false);
  assert.equal(sky.getCapabilities().sky_dome_secondary_rainbow_toggle, false);
  assert.deepEqual(
    sky.getCapabilityGaps().map((g) => g.reason),
    ['context_lost', 'context_lost']
  );
  const blocked = sky.applySkyInputs(bothOn);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'context_lost');

  const restored = sky.onContextRestored();
  assertDeepFrozen(restored);
  assert.equal(restored.ok, true);
  assert.equal(restored.contextLost, false);
  assert.equal(restored.contextGeneration, 1);
  assert.notEqual(sky._material, oldMat);
  assert.notEqual(sky._material.uuid, oldMat.uuid);
  assert.equal(sky.mesh.material, sky._material);
  assert.equal(oldMatDisposed, 1);
  assert.deepEqual(sky.getCapabilityGaps(), []);

  // Exact same frame re-applies cleanly on rebuilt material
  const reapplied = sky.applySkyInputs(bothOn);
  assert.equal(reapplied.ok, true);
  assert.equal(reapplied.applied, true);
  assert.equal(reapplied.contextGeneration, 1);
  assert.equal(sky.mesh.material.uniforms.uCloudWindEnabled.value, 1);
  near(sky.mesh.material.uniforms.uCloudWindOffset.value.x, 0.15);
  near(sky.mesh.material.uniforms.uCloudWindOffset.value.y, -0.15);
  assert.equal(sky.mesh.material.uniforms.uSecondaryRainbowScale.value, 0);

  // Missing material cases
  const basicMat = new THREE.MeshBasicMaterial();
  t.after(() => basicMat.dispose());
  const savedMat = sky._material;
  sky.mesh.material = null;
  assert.equal(sky.getCapabilities().hasMaterial, false);
  assert.deepEqual(
    sky.getCapabilityGaps().map((g) => g.reason),
    ['missing_material', 'missing_material']
  );
  const missRes1 = sky.applySkyInputs(bothOn);
  assert.equal(missRes1.ok, false);
  assert.equal(missRes1.reason, 'missing_material');

  sky.mesh.material = basicMat;
  assert.equal(sky.getCapabilities().hasMaterial, false);
  assert.equal(sky.applySkyInputs(bothOn).reason, 'missing_material');

  sky.mesh.material = [savedMat];
  assert.equal(sky.getCapabilities().hasMaterial, false);
  assert.equal(sky.applySkyInputs(bothOn).reason, 'missing_material');

  sky.mesh.material = savedMat;
  sky._material = null;
  assert.equal(sky.getCapabilities().hasMaterial, false);
  assert.equal(sky.applySkyInputs(bothOn).reason, 'missing_material');

  // Recover from dropped material via onContextRestored
  savedMat.dispose();
  assert.equal(sky.onContextRestored().ok, true);
  assert.equal(sky.getCapabilities().hasMaterial, true);
  assert.equal(sky.applySkyInputs(bothOn).applied, true);

  // Partial uniform binding: missing secondary rainbow keeps cloud wind working
  const partialMat = new THREE.ShaderMaterial({
    uniforms: {
      uCloudWindEnabled: { value: 0 },
      uCloudWindOffset: { value: new THREE.Vector2(0, 0) },
      // Unreferenced JS-only secondary uniform must NOT count as supported
      uSecondaryRainbowScale: { value: 0.42 },
    },
    vertexShader: 'void main() { gl_Position = vec4(0.0); }',
    fragmentShader: [
      'uniform float uCloudWindEnabled;',
      'uniform vec2 uCloudWindOffset;',
      '// uniform float uSecondaryRainbowScale; uSecondaryRainbowScale',
      'void main() { gl_FragColor = vec4(uCloudWindEnabled, uCloudWindOffset.x, 0.0, 1.0); }',
    ].join('\n'),
  });
  t.after(() => partialMat.dispose());
  sky.mesh.material = partialMat;

  const pCaps = sky.getCapabilities();
  assert.equal(pCaps.sky_cloud_wind_vector, true);
  assert.equal(pCaps.sky_dome_secondary_rainbow_toggle, false);
  assert.equal(pCaps.reasons.sky_dome_secondary_rainbow_toggle, 'single_rainbow_veil_uniform');
  assert.deepEqual(sky.getCapabilityGaps(), [
    {
      id: 'sky_dome_secondary_rainbow_toggle',
      target: 'CelestialSkyAndAuroraDome3D',
      reason: 'single_rainbow_veil_uniform',
    },
  ]);

  const pRes = sky.applySkyInputs(bothOn);
  assert.equal(pRes.ok, true);
  assert.equal(pRes.applied, true);
  assert.deepEqual(pRes.items, [
    { id: 'sky_cloud_wind_vector', enabled: true, applied: true, reason: 'applied' },
    {
      id: 'sky_dome_secondary_rainbow_toggle',
      enabled: false,
      applied: false,
      reason: 'single_rainbow_veil_uniform',
    },
  ]);
  assert.equal(partialMat.uniforms.uCloudWindEnabled.value, 1);
  near(partialMat.uniforms.uCloudWindOffset.value.x, 0.15);
  assert.equal(partialMat.uniforms.uSecondaryRainbowScale.value, 0.42);
  near(sky.getUniformSnapshot().cloudWindOffset.x, 0.15);

  // Dropping uCloudWindOffset mid-flight resets remaining uCloudWindEnabled back to 0
  delete partialMat.uniforms.uCloudWindOffset;
  const pRes2 = sky.applySkyInputs(bothOn);
  assert.equal(pRes2.ok, true);
  assert.equal(pRes2.reverted, true);
  assert.equal(partialMat.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(pRes2.items[0].reason, 'no_wind_advection_uniform');

  // Constructor capability overrides and initial contextLost
  const restricted = new CelestialSkyAndAuroraDome3D({
    capabilities: { sky_cloud_wind_vector: false, contextLost: true },
  });
  t.after(() => restricted.dispose());
  assert.equal(restricted.getCapabilities().contextLost, true);
  assert.equal(restricted.applySkyInputs(bothOn).reason, 'context_lost');
  restricted.onContextRestored();
  assert.equal(restricted.getCapabilities().sky_cloud_wind_vector, false);
  assert.equal(restricted.getCapabilities().reasons.sky_cloud_wind_vector, 'no_wind_advection_uniform');
  assert.equal(restricted.getCapabilities().sky_dome_secondary_rainbow_toggle, true);
});

test('strict rejection: invalid shapes, getters, dangerous keys, cycles, sheltered frames, and disposal', (t) => {
  const sky = new CelestialSkyAndAuroraDome3D();
  t.after(() => sky.dispose());

  const sf = makeSf({ tick: 7, simMs: 10000, wind: { x: 6, z: -8 } });
  const valid = projectSky(sf, {
    features: { sky_cloud_wind_vector: true, sky_dome_secondary_rainbow_toggle: true },
    capabilities: ALL_CAPS_TRUE,
    secondaryRainbow: false,
  });
  assert.equal(sky.applySkyInputs(valid).applied, true);

  const snapBefore = sky.getUniformSnapshot();
  let getterCalls = 0;
  const withGetter = (obj, key, val) => {
    Object.defineProperty(obj, key, {
      enumerable: true,
      get() {
        getterCalls += 1;
        return val;
      },
    });
    return obj;
  };

  assert.deepEqual(sky.applySkyInputs(null), { ok: false, reason: 'missing_inputs' });
  assert.deepEqual(sky.applySkyInputs(undefined), { ok: false, reason: 'missing_inputs' });

  const symBad = cloneSky(valid);
  symBad[Symbol('extra')] = 1;
  const nonEnum = cloneSky(valid);
  Object.defineProperty(nonEnum, 'tick', { value: 7, enumerable: false });
  const cycleTop = cloneSky(valid);
  cycleTop.cloudWind = cycleTop;
  const cycleDir = cloneSky(valid);
  cycleDir.cloudWind.direction = cycleDir.cloudWind;
  const nestedProto = cloneSky(valid);
  Object.defineProperty(nestedProto.cloudWind, '__proto__', { value: {}, enumerable: true });
  const topProto = JSON.parse('{"__proto__":{},"tick":1}');

  const badCases = [
    42,
    'sky',
    [],
    new Date(),
    new Map(),
    {},
    topProto,
    nestedProto,
    { ...cloneSky(valid), constructor: 1 },
    { ...cloneSky(valid), prototype: 1 },
    { ...cloneSky(valid), camera: { x: 0 } },
    symBad,
    nonEnum,
    cycleTop,
    cycleDir,
    withGetter(cloneSky(valid), 'tick', 7),
    { ...cloneSky(valid), sunDirection: withGetter({ ...valid.sunDirection }, 'x', 0) },
    { ...cloneSky(valid), cloudWind: withGetter({ ...cloneSky(valid).cloudWind }, 'x', 6) },
    {
      ...cloneSky(valid),
      cloudWind: {
        ...cloneSky(valid).cloudWind,
        direction: withGetter({ ...valid.cloudWind.direction }, 'z', 0),
      },
    },
    {
      ...cloneSky(valid),
      secondaryRainbow: withGetter({ ...valid.secondaryRainbow }, 'value', false),
    },
    { ...cloneSky(valid), tick: '7' },
    { ...cloneSky(valid), tick: -1 },
    { ...cloneSky(valid), tick: 1.5 },
    { ...cloneSky(valid), seconds: '10' },
    { ...cloneSky(valid), seconds: -1 },
    { ...cloneSky(valid), seconds: Number.NaN },
    { ...cloneSky(valid), seconds: Number.POSITIVE_INFINITY },
    { ...cloneSky(valid), seconds: 1e39 },
    { ...cloneSky(valid), tier: 'low' },
    { ...cloneSky(valid), requestedTier: 'standard' },
    { ...cloneSky(valid), rain01: 1.1 },
    { ...cloneSky(valid), shelter01: -0.01 },
    { ...cloneSky(valid), sheltered: true },
    { ...cloneSky(valid), shelter01: 0.5, sheltered: false },
    { ...cloneSky(valid), sunDirection: { x: 0, y: 0, z: 0 } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, space: 'camera_xz' } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, x: '6' } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, x: 1e39 } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, calm: true } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, direction: { x: -0.6, z: 0.8 } } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, direction: { x: 2, z: 0 } } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, reason: 'disabled_by_option' } },
    { ...cloneSky(valid), cloudWind: { ...cloneSky(valid).cloudWind, permitted: false } },
    { ...cloneSky(valid), secondaryRainbow: { ...valid.secondaryRainbow, value: null } },
    { ...cloneSky(valid), secondaryRainbow: { ...valid.secondaryRainbow, value: 0 } },
    { ...cloneSky(valid), secondaryRainbow: { ...valid.secondaryRainbow, opacityScale: 1.5 } },
    { ...cloneSky(valid), secondaryRainbow: { ...valid.secondaryRainbow, reason: 'disabled_by_option' } },
    { ...cloneSky(valid), secondaryRainbow: { ...valid.secondaryRainbow, permitted: false } },
  ];

  for (const bad of badCases) {
    const res = sky.applySkyInputs(bad);
    assert.equal(res.ok, false);
    assert.equal(Object.isFrozen(res), true);
    assert.equal(typeof res.reason, 'string');
  }
  assert.equal(sky.applySkyInputs(topProto).reason, 'dangerous_property');
  assert.equal(sky.applySkyInputs(nestedProto).reason, 'dangerous_property');
  assert.equal(getterCalls, 0, 'getters must never be invoked during validation');

  // Sheltered valid frame is rejected without mutating outdoor uniforms
  const shelteredSf = makeSf({ tick: 8, simMs: 11000, shelter: 0.5, wind: { x: 0, z: 0 } });
  const shelteredSky = projectSky(shelteredSf, {
    features: { sky_cloud_wind_vector: true },
    capabilities: ALL_CAPS_TRUE,
  });
  assert.deepEqual(sky.applySkyInputs(shelteredSky), { ok: false, reason: 'sheltered_sky_frame' });

  // All invalid and sheltered calls left outdoor uniforms untouched
  assert.deepEqual(sky.getUniformSnapshot(), snapBefore);

  // clearSkyInputs reverts active overrides cleanly
  const cleared = sky.clearSkyInputs();
  assert.equal(cleared.ok, true);
  assert.equal(cleared.applied, true);
  assert.equal(cleared.reverted, true);
  assert.equal(sky.uniforms.uCloudWindEnabled.value, 0);
  assert.equal(sky.uniforms.uSecondaryRainbowScale.value, 0.42);

  // Negative-zero normalization on non-frozen valid calm frame
  const negZero = {
    tick: -0,
    seconds: -0,
    tier: 'HIGH',
    requestedTier: 'HIGH',
    sunDirection: { x: -0, y: 1, z: -0 },
    rain01: -0,
    shelter01: -0,
    sheltered: false,
    cloudWind: {
      permitted: true,
      space: 'world_xz',
      x: -0,
      z: -0,
      speedMps: -0,
      direction: { x: -0, z: -0 },
      calm: true,
      clamped: false,
      reason: 'permitted',
    },
    secondaryRainbow: {
      permitted: true,
      value: false,
      allowedByTier: true,
      primaryAllowedByTier: true,
      opacityScale: -0,
      reason: 'permitted',
    },
  };
  const nzRes = sky.applySkyInputs(negZero);
  assert.equal(nzRes.ok, true);
  assert.equal(Object.is(nzRes.tick, 0), true);
  assert.equal(Object.is(nzRes.seconds, 0), true);
  assert.equal(Object.is(sky.uniforms.uCloudWindOffset.value.x, 0), true);
  assert.equal(Object.is(sky.uniforms.uCloudWindOffset.value.y, 0), true);

  // Idempotent disposal blocks all mutating methods and updates capability readback
  sky.dispose();
  sky.dispose();
  assert.deepEqual(sky.applySkyInputs(valid), { ok: false, reason: 'disposed' });
  assert.deepEqual(sky.clearSkyInputs(), { ok: false, reason: 'disposed' });
  assert.deepEqual(sky.onContextLost(), { ok: false, reason: 'disposed' });
  assert.deepEqual(sky.onContextRestored(), { ok: false, reason: 'disposed' });
  assert.equal(sky.getCapabilities().disposed, true);
  assert.equal(sky.getCapabilities().sky_cloud_wind_vector, false);
  assert.equal(sky.getCapabilities().sky_dome_secondary_rainbow_toggle, false);
  assert.deepEqual(
    sky.getCapabilityGaps().map((g) => g.reason),
    ['disposed', 'disposed']
  );
});
