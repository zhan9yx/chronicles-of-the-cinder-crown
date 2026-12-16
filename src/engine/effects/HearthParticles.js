import { DeterministicPrngStream } from '../../world/generation/WorldRngStreams.js';
import { DEFAULT_SHADER_QUALITY_TIER, SHADER_QUALITY_PRESETS } from '../ShaderQuality.js';
import { AI_PARTICLE_DECIMATION_STRIDES, TIER_DISTANCE_THRESHOLDS } from '../PerformanceAndCullingOptimizer3D.js';

const TAU = Math.PI * 2;
const FULL_DENSITY = 48;
const burning = ['flame', 'smoke', 'ember', 'flame', 'smoke', 'flame', 'ember', 'smoke'];
const sheltered = ['flame', 'ember', 'flame'];
const cooling = ['ember'];
const invalid = reason => ({ok:false, reason});
const key = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const finite = Number.isFinite;
const coordinate = n => finite(n) && finite(Math.fround(n));

function triple(v, valid) {
  return Array.isArray(v) && v.length === 3 && valid(v[0]) && valid(v[1]) && valid(v[2]);
}

function checkProjection(p) {
  if (!p || Object.getPrototypeOf(p) !== Object.prototype || !key(p.id)) return 'id';
  if (!Number.isSafeInteger(p.revision) || p.revision < 0) return 'revision';
  if (!['cold', 'flame', 'embers'].includes(p.phase)) return 'phase';
  if (!finite(p.heat) || p.heat < 0 || p.heat > 1) return 'heat';
  if (!(p.phase === 'cold' && p.fireAt == null) && !triple(p.fireAt, coordinate)) return 'fireAt';
  if (p.smokeAt != null && !triple(p.smokeAt, coordinate)) return 'smokeAt';
}

// Use the renderer's particle distance bands. Decimate density instead of
// accumulating time steps, so a near view resumes at the same absolute time.
function density({tier = DEFAULT_SHADER_QUALITY_TIER, cameraDistanceM = 0, inFrustum = true}) {
  if (!key(tier) || !Object.hasOwn(SHADER_QUALITY_PRESETS, tier) ||
      !finite(cameraDistanceM) || cameraDistanceM < 0 || typeof inFrustum !== 'boolean') return null;
  const {tier0MaxMeters, tier1MaxMeters} = TIER_DISTANCE_THRESHOLDS;
  if (!inFrustum || cameraDistanceM >= tier1MaxMeters) return 0;
  const stride = cameraDistanceM < tier0MaxMeters ? AI_PARTICLE_DECIMATION_STRIDES.tier0ParticleStride
    : AI_PARTICLE_DECIMATION_STRIDES.tier1ParticleStride;
  return Math.round(FULL_DENSITY * SHADER_QUALITY_PRESETS[tier].costProfile.relativeGpuCost / stride);
}

function emitter(p, limit) {
  const outlet = p.smokeAt && p.smokeAt[1] > p.fireAt[1];
  const roles = p.phase === 'embers' ? cooling : outlet ? burning : sheltered;
  const amount = p.phase === 'embers' ? p.heat / 3 : 0.25 + 0.75 * p.heat;
  return {p, roles, count:Math.ceil(limit * amount), channels:{}};
}

// Each channel has one period and a low-discrepancy sequence of birth offsets.
// The first tongue and the mouth of the plume stay attached at every budget.
function particle(source, index, seed, seconds, wind) {
  const {p, roles, channels} = source;
  const {id, heat} = p;
  const kind = roles[index % roles.length];
  if (!channels[kind]) {
    // The caller supplies the world/region seed and persistent placement ID.
    // A fuel receipt changing revision must not restart the three oscillators.
    source.rng ??= new DeterministicPrngStream(JSON.stringify(['hearth', seed, id]));
    const rng = source.rng.fork(kind);
    const period = kind === 'smoke' ? 2.8 : kind === 'flame' ? 0.62 : 1.15;
    channels[kind] = {rng, birth:seconds % period / period + rng.nextFloat(), next:0};
  }
  const channel = channels[kind];
  const i = channel.next++;
  const phase = (channel.birth + i * 0.61803398875) % 1;
  const angle = channel.rng.nextFloat() * TAU;
  const variation = channel.rng.nextFloat();
  const pulse = Math.sin(TAU * phase + angle);
  const fade = Math.min(1, phase * 10) * (1 - phase);
  const [x, y, z] = kind === 'smoke' ? p.smokeAt : p.fireAt;
  let position, size, opacity;
  if (kind === 'smoke') {
    // Buoyancy keeps the jet rising even in a downdraft. Horizontal drag
    // builds from zero at the lip, then the plume entrains surrounding air.
    const t = i === 0 ? 0 : phase * 2.8;
    const height = t * (0.64 + 0.42 * heat + 0.28 * wind[1]);
    const drift = t - 0.52 * (1 - Math.exp(-t / 0.52));
    const spread = height * (0.04 + 0.13 * variation);
    const curl = angle + 2.4 * height;
    position = [x + wind[0] * drift + spread * Math.cos(curl), y + height,
      z + wind[2] * drift + spread * Math.sin(curl)];
    size = 0.18 + 0.36 * height + (i === 0 ? 0.018 * pulse : 0);
    opacity = heat * (i === 0 ? 0.21 + 0.035 * pulse : 0.32 * fade * (1 - phase));
  } else if (kind === 'flame') {
    const t = i === 0 ? 0 : phase;
    const radius = i === 0 ? 0 : (0.04 + 0.105 * variation) * (1 - 0.72 * t);
    const bend = angle + 0.42 * pulse;
    const lift = t * (0.18 + 0.26 * heat);
    position = [x + radius * Math.cos(bend) + 0.04 * lift * wind[0], y + lift,
      z + radius * Math.sin(bend) + 0.04 * lift * wind[2]];
    size = (0.12 + 0.17 * heat) * (1 - 0.74 * t) * (0.93 + 0.13 * pulse);
    opacity = heat * (i === 0 ? 0.86 + 0.06 * pulse : 0.84 * fade);
  } else {
    // A bed of coals survives extinguishing. Only a burning fire lifts sparks.
    const spark = p.phase === 'flame' && i % 3 === 2;
    const radius = (0.04 + 0.14 * variation) * (spark ? 1 - phase : 1);
    const height = spark ? heat * phase * (0.78 - 0.39 * phase) : 0.012;
    position = [x + radius * Math.cos(angle) + 0.05 * height * wind[0], y + height,
      z + radius * Math.sin(angle) + 0.05 * height * wind[2]];
    size = (spark ? 0.025 : 0.04 + 0.035 * variation) * (0.4 + 0.6 * heat);
    opacity = heat * (spark ? fade : 0.73 + 0.22 * pulse);
  }
  return {id, kind, phase, position, size, opacity};
}

/**
 * Pure local-metre samples. A batch may supply an array to share one integer
 * budget across hearths. Optional tier, cameraDistanceM and inFrustum apply
 * to the whole binding. No flue or facility state is inferred from rendering.
 */
export function sampleHearthParticles(projection, frame) {
  if (!frame || typeof frame !== 'object') return invalid('frame');
  const {seconds, wind, seed, budget} = frame;
  if (!finite(seconds) || seconds < 0) return invalid('seconds');
  if (!triple(wind, finite)) return invalid('wind');
  if (!key(seed) && !Number.isSafeInteger(seed)) return invalid('seed');
  if (!Number.isSafeInteger(budget) || budget < 0) return invalid('budget');
  const limit = density(frame);
  if (limit === null) return invalid('quality');
  const sources = [];
  const seen = new Set();
  for (const p of Array.isArray(projection) ? projection : [projection]) {
    const reason = checkProjection(p);
    if (reason) return invalid(reason);
    if (seen.has(p.id)) return invalid('duplicate_id');
    seen.add(p.id);
    if (limit && budget && p.phase !== 'cold' && p.heat > 0) sources.push(emitter(p, limit));
  }
  if (!sources.length) return [];
  sources.sort((a,b) => a.p.id < b.p.id ? -1 : 1);
  const flow = [3 * Math.tanh(wind[0] / 3), Math.tanh(wind[1]), 3 * Math.tanh(wind[2] / 3)];
  const samples = [];
  for (let i = 0; i < limit; i++) {
    for (const source of sources) {
      if (i >= source.count) continue;
      samples.push(particle(source, i, seed, seconds, flow));
      if (samples.length === budget) return samples;
    }
  }
  return samples;
}
