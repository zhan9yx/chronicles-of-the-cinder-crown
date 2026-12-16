import { DeterministicPrngStream } from '../generation/WorldRngStreams.js';

// One vertex chunk for all forms and LODs. Supply the batch's wind clock
// and world velocity. Add the result AFTER the instance and parent transforms
// and BEFORE the view transform. A CPU-heaved instance supplies zero waveY.
const shader = `
attribute vec4 aPlantWind; // height, fixed collar, flexibility, flutter phase
attribute vec4 aPlantSite; // world XZ, floating flag, current surface heave

vec3 plantWindOffset(vec3 localPoint, float seconds, vec3 wind) {
  float floating = aPlantSite.z;
  float heave = floating * aPlantSite.w * smoothstep(-0.04, 0.0, localPoint.y);
  float rise = localPoint.y - aPlantWind.y;
  float span = aPlantWind.x - aPlantWind.y;
  float speed = length(wind);
  if (rise <= 0.0 || span <= 0.0 || speed <= 0.000001 || aPlantWind.z == 0.0)
    return vec3(0.0, heave, 0.0);

  vec3 dir = wind / speed;
  float h = min(rise / span, 1.0);
  float bend = span * aPlantWind.z * h * h * (speed / (speed + 3.0));
  vec2 site = aPlantSite.xy;
  float travel = dot(site, dir.xz) * 0.26 - seconds * 2.08;
  float across = dot(site, vec2(-dir.z, dir.x)) * 0.14;
  float grain = sin(travel + sin(across) * 0.55) * 0.68
              + sin(travel * 1.82 - seconds * 0.64 + 0.75) * 0.32;
  float gust = grain * (0.78 + 0.36 * sin(travel * 0.38 - seconds * 0.45));
  float flutter = sin(seconds * 4.65 + site.x * 2.15 + site.y * 1.85
                    + localPoint.x * 10.5 + localPoint.z * 7.0 + aPlantWind.w - h);
  vec2 sway = dir.xz * (0.08 + gust * 0.068) + vec2(-dir.z, dir.x) * (flutter * 0.013 * h);
  float lift = (1.0 - floating) * (dir.y * 0.025 - abs(gust) * 0.013);
  return vec3(sway.x * bend, heave + lift * bend, sway.y * bend);
}
`;

// Keep this reference in step with the vertex chunk. The travelling bands
// and gust envelope are shared with InstancedMicroFoliage3D. Only fine
// flutter is keyed per plant, so neighbouring crowns still lean together.
function displacement([x, y, z], { seconds, wind, waveY = 0 }, attributes) {
  const [height, collar, flex, phase] = attributes.aPlantWind;
  const [wx, wz, floating] = attributes.aPlantSite;
  // Match the vertex attribute precision even when a fitted root rounds down.
  const localY = Math.fround(y), stem = Math.fround(0.04);
  const t = Math.min(1, Math.max(0, (localY + stem) / stem));
  const heave = floating && t > 0 ? waveY * t * t * (3 - 2 * t) : 0;
  const span = height - collar, rise = localY - collar;
  const speed = Math.hypot(...wind);
  if (rise <= 0 || span <= 0 || speed <= 1e-6 || flex === 0) return [0, heave, 0];

  const dx = wind[0] / speed, dy = wind[1] / speed, dz = wind[2] / speed;
  const h = Math.min(rise / span, 1);
  const bend = span * flex * h * h * (speed / (speed + 3));
  const travel = (wx * dx + wz * dz) * 0.26 - seconds * 2.08;
  const across = (-wx * dz + wz * dx) * 0.14;
  const grain = Math.sin(travel + Math.sin(across) * 0.55) * 0.68
    + Math.sin(travel * 1.82 - seconds * 0.64 + 0.75) * 0.32;
  const gust = grain * (0.78 + 0.36 * Math.sin(travel * 0.38 - seconds * 0.45));
  const flutter = Math.sin(seconds * 4.65 + wx * 2.15 + wz * 1.85 + x * 10.5 + z * 7 + phase - h);
  const along = 0.08 + gust * 0.068, side = flutter * 0.013 * h;
  const lift = (1 - floating) * (dy * 0.025 - Math.abs(gust) * 0.013);
  return [(dx * along - dz * side) * bend, heave + lift * bend, (dz * along + dx * side) * bend];
}

// Leave headroom for squared lengths and phase products in highp floats.
const scalar = n => Number.isFinite(n) && Math.abs(n) <= 1e18;
const point = p => Array.isArray(p) && p.length === 3 && scalar(p[0]) && scalar(p[1]) && scalar(p[2]);
const validFrame = f => f && scalar(f.seconds) && f.seconds >= 0 && point(f.wind) &&
  (f.waveY === undefined || scalar(f.waveY));
const forms = new Set(['tree', 'shrub', 'stump', 'log', 'reed', 'floating']);
const updated = Object.freeze({ ok: true });
const disposed = Object.freeze({ ok: false, reason: 'disposed' });

/**
 * Pack the two vec4s into the host's instanced buffers. The optional at and
 * contacts come directly from fitPlantRoots for spatial wind and uphill roots.
 * Use fitted local positions for the bed, y=0 for a floating pad. Its upper
 * four centimetres of stem flex with the water down to the minimum bed depth.
 */
export function plantWindBinding(habit, { lod = 0, at = [0, 0, 0], contacts } = {}) {
  const { id, form, heightM, flex, rootOffsets } = habit ?? {};
  if (typeof id !== 'string' || !id.trim() || !forms.has(form) ||
      !scalar(heightM) || Math.fround(heightM) <= 0 || !scalar(flex) || flex < 0 ||
      !Array.isArray(rootOffsets) || !rootOffsets.length || ![0, 1, 2].includes(lod) || !point(at)) {
    throw new TypeError('Invalid plant wind binding');
  }
  if (contacts !== undefined && (!Array.isArray(contacts) || contacts.length !== rootOffsets.length)) {
    throw new TypeError('Expected one contact per root');
  }
  let collar = 0;
  for (let i = 0; i < rootOffsets.length; i++) {
    const root = rootOffsets[i], fitted = contacts === undefined ? root : contacts[i]?.local;
    if (!point(root) || !point(fitted) || root[0] !== fitted[0] || root[2] !== fitted[2]) {
      throw new TypeError('Invalid or misordered root point');
    }
    collar = Math.max(collar, root[1], fitted[1]);
  }
  const phase = new DeterministicPrngStream(id).fork('plant.wind.flutter').nextFloat() * Math.PI * 2;
  const flexibility = form === 'log' || form === 'stump' ? 0 : Math.min(flex, 1);
  const attributes = Object.freeze({
    aPlantWind: new Float32Array([heightM, collar, flexibility, phase]),
    aPlantSite: new Float32Array([at[0], at[2], Number(form === 'floating'), 0]),
  });
  // No per-instance uniform registration, scene nodes, textures or timers.
  // Keep a private snapshot for repeated CPU probes, never retain a host frame.
  let current = { seconds: 0, wind: [0, 0, 0], waveY: 0 };
  return {
    lod, attributes, shader,
    update(frame) {
      if (!current) return disposed;
      if (!validFrame(frame)) return { ok: false, reason: 'invalid_frame' };
      current.seconds = frame.seconds;
      for (let i = 0; i < 3; i++) current.wind[i] = frame.wind[i];
      current.waveY = frame.waveY ?? 0;
      attributes.aPlantSite[3] = current.waveY;
      return updated;
    },
    offset(localPoint, frame = current) {
      if (!current) return disposed;
      if (!point(localPoint)) return { ok: false, reason: 'invalid_point' };
      if (!validFrame(frame)) return { ok: false, reason: 'invalid_frame' };
      return displacement(localPoint, frame, attributes);
    },
    dispose() {
      current = null;
    },
  };
}
