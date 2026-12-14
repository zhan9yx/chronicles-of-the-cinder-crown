/**
 * @file src/audio/SoundBusGraph.js
 * Canonical 6-channel hierarchical audio bus graph and deterministic headless WebAudio
 * simulation backend for Chronicles of the Cinder Crown (WP-05-01, contractVersion = 1).
 *
 * Bus hierarchy:
 *   master -> { music, ambient, sfx, dialogue, instrument }
 *
 * Guarantees:
 * - Single AudioContext and single master dynamics chain per application instance.
 * - Independent linear gain [0, 1] and independent mute state on all 6 buses.
 * - DeterministicHeadlessAudioContext in Node.js / CI environments tracking every
 *   OscillatorNode, AudioBufferSourceNode, and GainNode lifecycle for exact
 *   zero-leak and active-track assertions.
 */

export const CONTRACT_VERSION = 1;

export const SOUND_BUS_IDS = Object.freeze([
  'master',
  'music',
  'ambient',
  'sfx',
  'dialogue',
  'instrument',
]);

export const CHILD_SOUND_BUS_IDS = Object.freeze([
  'music',
  'ambient',
  'sfx',
  'dialogue',
  'instrument',
]);

export const DEFAULT_BUS_VOLUMES = Object.freeze({
  master: 0.80,
  music: 0.75,
  ambient: 0.70,
  sfx: 0.85,
  dialogue: 0.90,
  instrument: 0.85,
});

function clamp01(value, fallback = 0.8) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

class HeadlessAudioParam {
  constructor(initialValue = 1.0, context = null) {
    this._value = Number.isFinite(initialValue) ? initialValue : 1.0;
    this._context = context;
    /** @type {Array<{ type: string, value: number, time: number, timeConstant?: number }>} */
    this._events = [];
  }

  get value() {
    if (this._context && this._events.length > 0) {
      return this.getValueAtTime(this._context.currentTime);
    }
    return this._value;
  }

  set value(v) {
    const clean = Number.isFinite(v) ? v : 0;
    this._value = clean;
    this._events.length = 0;
  }

  setValueAtTime(value, startTime) {
    const v = Number.isFinite(value) ? value : 0;
    const t = Math.max(0, Number(startTime) || 0);
    this._pruneAfter(t);
    this._events.push({ type: 'set', value: v, time: t });
    if (!this._context || t <= this._context.currentTime + 1e-6) {
      this._value = v;
    }
    return this;
  }

  linearRampToValueAtTime(value, endTime) {
    const v = Number.isFinite(value) ? value : 0;
    const t = Math.max(0, Number(endTime) || 0);
    this._pruneAfter(t);
    this._events.push({ type: 'linear', value: v, time: t });
    return this;
  }

  exponentialRampToValueAtTime(value, endTime) {
    const v = Number.isFinite(value) ? Math.max(1e-6, value) : 1e-6;
    const t = Math.max(0, Number(endTime) || 0);
    this._pruneAfter(t);
    this._events.push({ type: 'exp', value: v, time: t });
    return this;
  }

  setTargetAtTime(target, startTime, timeConstant = 0.05) {
    const v = Number.isFinite(target) ? target : 0;
    const t = Math.max(0, Number(startTime) || 0);
    const tc = Math.max(1e-4, Number(timeConstant) || 0.05);
    this._pruneAfter(t);
    this._events.push({ type: 'target', value: v, time: t, timeConstant: tc });
    return this;
  }

  cancelScheduledValues(cancelTime = 0) {
    const t = Math.max(0, Number(cancelTime) || 0);
    const snap = this.getValueAtTime(t);
    this._pruneAfter(t);
    this._value = snap;
    return this;
  }

  _pruneAfter(time) {
    while (this._events.length > 0 && this._events[this._events.length - 1].time >= time - 1e-9) {
      this._events.pop();
    }
  }

  getValueAtTime(queryTime) {
    const t = Math.max(0, Number(queryTime) || 0);
    if (this._events.length === 0) return this._value;

    let prevVal = this._value;
    let prevTime = 0;

    for (let i = 0; i < this._events.length; i += 1) {
      const ev = this._events[i];
      if (ev.type === 'set') {
        if (t < ev.time) return prevVal;
        prevVal = ev.value;
        prevTime = ev.time;
      } else if (ev.type === 'linear' || ev.type === 'exp') {
        if (t <= prevTime) return prevVal;
        if (t < ev.time) {
          const span = Math.max(1e-6, ev.time - prevTime);
          const alpha = (t - prevTime) / span;
          return prevVal + (ev.value - prevVal) * alpha;
        }
        prevVal = ev.value;
        prevTime = ev.time;
      } else if (ev.type === 'target') {
        if (t < ev.time) return prevVal;
        const nextEv = i + 1 < this._events.length ? this._events[i + 1] : null;
        const evalT = nextEv && t >= nextEv.time ? nextEv.time : t;
        const dt = Math.max(0, evalT - ev.time);
        const decayed = ev.value + (prevVal - ev.value) * Math.exp(-dt / (ev.timeConstant || 0.05));
        if (!nextEv || t < nextEv.time) return decayed;
        prevVal = decayed;
        prevTime = nextEv.time;
      }
    }
    return prevVal;
  }
}

class HeadlessAudioNode {
  constructor(context, kind) {
    this.context = context;
    this.kind = kind;
    this.id = `${kind}_${++context._nodeSeq}`;
    /** @type {Set<object>} */
    this.outputs = new Set();
    this.disconnected = false;
    context._allNodes.add(this);
  }

  connect(target) {
    if (target) {
      this.outputs.add(target);
      this.disconnected = false;
    }
    return target;
  }

  disconnect(target = undefined) {
    if (target !== undefined) {
      this.outputs.delete(target);
      if (this.outputs.size === 0) this.disconnected = true;
    } else {
      this.outputs.clear();
      this.disconnected = true;
    }
  }
}

class HeadlessSourceNode extends HeadlessAudioNode {
  constructor(context, kind) {
    super(context, kind);
    this.started = false;
    this.stopped = false;
    this.startTime = null;
    this.stopTime = null;
    this.onended = null;
    this._endedFired = false;
    context._sourceNodes.add(this);
  }

  start(when = 0) {
    if (this.started) {
      throw new Error(`${this.kind} cannot be started more than once`);
    }
    const t = Math.max(this.context.currentTime, Number(when) || 0);
    this.started = true;
    this.startTime = t;
  }

  stop(when = 0) {
    if (!this.started) {
      this.stopped = true;
      this.stopTime = this.context.currentTime;
      this._finalizeStop();
      return;
    }
    const t = Math.max(0, Number(when) || this.context.currentTime);
    this.stopTime = this.stopTime === null ? t : Math.min(this.stopTime, t);
    if (this.stopTime <= this.context.currentTime + 1e-6) {
      this._finalizeStop();
    }
  }

  _finalizeStop() {
    if (this._endedFired) return;
    this.stopped = true;
    this._endedFired = true;
    this.context._activeEndedCount += 1;
    if (typeof this.onended === 'function') {
      const fn = this.onended;
      this.onended = null;
      fn({ target: this });
    }
  }

  isSoundingAt(queryTime) {
    if (!this.started || this.disconnected) return false;
    if (this.stopped && (this.stopTime === null || queryTime >= this.stopTime - 1e-6)) return false;
    if (this.startTime !== null && queryTime < this.startTime - 1e-6) return false;
    if (this.stopTime !== null && queryTime >= this.stopTime - 1e-6) return false;
    return true;
  }
}

/**
 * Deterministic WebAudio-compatible context for headless Node.js test harnesses and server simulations.
 */
export class DeterministicHeadlessAudioContext {
  constructor(options = {}) {
    this.isDeterministicHeadless = true;
    this.sampleRate = Number(options.sampleRate) > 0 ? Number(options.sampleRate) : 48000;
    this.state = options.initialState === 'running' ? 'running' : 'suspended';
    this._currentTime = 0;
    this._nodeSeq = 0;
    this._activeEndedCount = 0;
    /** @type {Set<HeadlessAudioNode>} */
    this._allNodes = new Set();
    /** @type {Set<HeadlessSourceNode>} */
    this._sourceNodes = new Set();
    this.destination = new HeadlessAudioNode(this, 'destination');
  }

  get currentTime() {
    return this._currentTime;
  }

  advanceTimeSec(deltaSec) {
    if (this.state === 'closed') return this._currentTime;
    const dt = Math.max(0, Number(deltaSec) || 0);
    this._currentTime = Number((this._currentTime + dt).toFixed(6));
    for (const src of Array.from(this._sourceNodes)) {
      if (src.started && !src.stopped && src.stopTime !== null && src.stopTime <= this._currentTime + 1e-6) {
        src._finalizeStop();
      }
    }
    return this._currentTime;
  }

  advanceTimeMs(deltaMs) {
    return this.advanceTimeSec((Number(deltaMs) || 0) / 1000);
  }

  async resume() {
    if (this.state !== 'closed') {
      this.state = 'running';
    }
  }

  async suspend() {
    if (this.state === 'running') {
      this.state = 'suspended';
    }
  }

  async close() {
    if (this.state === 'closed') return;
    for (const src of Array.from(this._sourceNodes)) {
      if (!src.stopped) {
        src._finalizeStop();
      }
      src.disconnect();
    }
    for (const node of Array.from(this._allNodes)) {
      if (node !== this.destination) {
        node.disconnect();
      }
    }
    this.state = 'closed';
  }

  createGain() {
    const node = new HeadlessAudioNode(this, 'gain');
    node.gain = new HeadlessAudioParam(1.0, this);
    return node;
  }

  createOscillator() {
    const osc = new HeadlessSourceNode(this, 'oscillator');
    osc.type = 'sine';
    osc.frequency = new HeadlessAudioParam(440, this);
    osc.detune = new HeadlessAudioParam(0, this);
    return osc;
  }

  createBuffer(channels = 1, length = 4800, sampleRate = this.sampleRate) {
    const chCount = Math.max(1, Math.floor(Number(channels) || 1));
    const len = Math.max(1, Math.floor(Number(length) || 1));
    const channelArrays = Array.from({ length: chCount }, () => new Float32Array(len));
    return {
      numberOfChannels: chCount,
      length: len,
      sampleRate,
      duration: len / sampleRate,
      getChannelData(c = 0) {
        return channelArrays[Math.max(0, Math.min(chCount - 1, c))];
      },
    };
  }

  createBufferSource() {
    const src = new HeadlessSourceNode(this, 'buffer_source');
    src.buffer = null;
    src.loop = false;
    src.playbackRate = new HeadlessAudioParam(1.0, this);
    return src;
  }

  createBiquadFilter() {
    const node = new HeadlessAudioNode(this, 'biquad_filter');
    node.type = 'lowpass';
    node.frequency = new HeadlessAudioParam(1000, this);
    node.Q = new HeadlessAudioParam(1.0, this);
    node.gain = new HeadlessAudioParam(0.0, this);
    return node;
  }

  createDynamicsCompressor() {
    const node = new HeadlessAudioNode(this, 'dynamics_compressor');
    node.threshold = new HeadlessAudioParam(-14, this);
    node.knee = new HeadlessAudioParam(18, this);
    node.ratio = new HeadlessAudioParam(4, this);
    node.attack = new HeadlessAudioParam(0.003, this);
    node.release = new HeadlessAudioParam(0.22, this);
    return node;
  }

  createDelay(maxDelayTime = 1.0) {
    const node = new HeadlessAudioNode(this, 'delay');
    node.maxDelayTime = maxDelayTime;
    node.delayTime = new HeadlessAudioParam(0.0, this);
    return node;
  }

  createConvolver() {
    const node = new HeadlessAudioNode(this, 'convolver');
    node.buffer = null;
    node.normalize = true;
    return node;
  }

  createStereoPanner() {
    const node = new HeadlessAudioNode(this, 'stereo_panner');
    node.pan = new HeadlessAudioParam(0.0, this);
    return node;
  }

  getLiveSourceNodes() {
    const live = [];
    for (const src of this._sourceNodes) {
      if (src.started && !src.stopped && !src.disconnected) {
        live.push(src);
      }
    }
    return live;
  }

  getSoundingSourceNodesAt(queryTime = this._currentTime) {
    const sounding = [];
    for (const src of this._sourceNodes) {
      if (src.isSoundingAt(queryTime)) {
        sounding.push(src);
      }
    }
    return sounding;
  }

  getStats() {
    return {
      state: this.state,
      currentTime: this._currentTime,
      totalCreatedNodes: this._allNodes.size,
      totalCreatedSources: this._sourceNodes.size,
      liveSourceNodeCount: this.getLiveSourceNodes().length,
      soundingSourceNodeCount: this.getSoundingSourceNodesAt(this._currentTime).length,
      endedSourceNodeCount: this._activeEndedCount,
    };
  }
}

export function resolveOrCreateAudioContext(options = {}) {
  if (options.audioContext) {
    return { context: options.audioContext, isOwned: options.ownContext === true };
  }
  if (options.preferHeadless !== true && typeof globalThis !== 'undefined') {
    const NativeCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (typeof NativeCtx === 'function') {
      return { context: new NativeCtx(), isOwned: true };
    }
  }
  return {
    context: new DeterministicHeadlessAudioContext(options),
    isOwned: true,
  };
}

/**
 * Authoritative 6-channel hierarchical sound bus graph:
 *   master -> { music, ambient, sfx, dialogue, instrument }
 */
export class SoundBusGraph {
  /**
   * @param {object} [options]
   * @param {object} [options.audioContext]
   * @param {boolean} [options.preferHeadless]
   * @param {Record<string, number>} [options.initialVolumes]
   * @param {Record<string, boolean>} [options.initialMutes]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    const { context, isOwned } = resolveOrCreateAudioContext(options);
    this.ctx = context;
    this._ownsContext = isOwned;
    this._disposed = false;

    /** @type {Map<string, number>} */
    this._volumes = new Map();
    /** @type {Map<string, boolean>} */
    this._mutes = new Map();
    /** @type {Map<string, object>} */
    this._busNodes = new Map();

    for (const busId of SOUND_BUS_IDS) {
      const initVol = options.initialVolumes && busId in options.initialVolumes
        ? clamp01(options.initialVolumes[busId], DEFAULT_BUS_VOLUMES[busId])
        : DEFAULT_BUS_VOLUMES[busId];
      const initMute = Boolean(options.initialMutes && options.initialMutes[busId]);
      this._volumes.set(busId, initVol);
      this._mutes.set(busId, initMute);
    }

    this._musicDuckFactor = 1.0;
    this._buildBusTopology();
  }

  get disposed() {
    return this._disposed;
  }

  get busIds() {
    return SOUND_BUS_IDS;
  }

  _assertValidBus(busId) {
    if (!SOUND_BUS_IDS.includes(busId)) {
      throw new RangeError(`Unknown audio bus "${String(busId)}". Expected one of: ${SOUND_BUS_IDS.join(', ')}`);
    }
  }

  _buildBusTopology() {
    const masterGain = this.ctx.createGain();
    this._busNodes.set('master', masterGain);

    // Anti-clipping dynamics limiter between masterGain and destination when available
    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      const limiter = this.ctx.createDynamicsCompressor();
      if (limiter.threshold) limiter.threshold.value = -12;
      if (limiter.knee) limiter.knee.value = 16;
      if (limiter.ratio) limiter.ratio.value = 4;
      if (limiter.attack) limiter.attack.value = 0.003;
      if (limiter.release) limiter.release.value = 0.20;
      masterGain.connect(limiter);
      limiter.connect(this.ctx.destination);
      this.masterLimiter = limiter;
    } else {
      masterGain.connect(this.ctx.destination);
      this.masterLimiter = null;
    }

    for (const childId of CHILD_SOUND_BUS_IDS) {
      const gainNode = this.ctx.createGain();
      gainNode.connect(masterGain);
      this._busNodes.set(childId, gainNode);
    }

    this._syncAllBusGains(true);
  }

  _computeNodeTargetGain(busId) {
    const muted = this._mutes.get(busId) === true;
    if (busId === 'master') {
      return muted ? 0.0 : this._volumes.get('master');
    }
    if (muted || this._mutes.get('master') === true) {
      return 0.0;
    }
    const base = this._volumes.get(busId);
    return busId === 'music' ? base * this._musicDuckFactor : base;
  }

  _applyBusGain(busId, immediate = false) {
    const node = this._busNodes.get(busId);
    if (!node || !node.gain || this._disposed || this.ctx.state === 'closed') return;
    const target = this._computeNodeTargetGain(busId);
    const now = Number(this.ctx.currentTime) || 0;
    if (immediate || typeof node.gain.setTargetAtTime !== 'function') {
      node.gain.value = target;
    } else {
      node.gain.setValueAtTime(node.gain.value, now);
      node.gain.setTargetAtTime(target, now, 0.03);
    }
  }

  _syncAllBusGains(immediate = false) {
    for (const busId of SOUND_BUS_IDS) {
      this._applyBusGain(busId, immediate);
    }
  }

  getBusNode(busId) {
    this._assertValidBus(busId);
    return this._busNodes.get(busId) || null;
  }

  setBusVolume(busId, volume, options = {}) {
    this._assertValidBus(busId);
    const clean = clamp01(volume, DEFAULT_BUS_VOLUMES[busId]);
    this._volumes.set(busId, clean);
    this._applyBusGain(busId, options.immediate === true);
    return clean;
  }

  getBusVolume(busId) {
    this._assertValidBus(busId);
    return this._volumes.get(busId);
  }

  setBusMuted(busId, muted, options = {}) {
    this._assertValidBus(busId);
    const flag = Boolean(muted);
    this._mutes.set(busId, flag);
    if (busId === 'master') {
      this._syncAllBusGains(options.immediate === true);
    } else {
      this._applyBusGain(busId, options.immediate === true);
    }
    return flag;
  }

  isBusMuted(busId) {
    this._assertValidBus(busId);
    return this._mutes.get(busId) === true;
  }

  setMusicDucking(active, duckFactor = 0.266, options = {}) {
    this._musicDuckFactor = active ? clamp01(duckFactor, 0.266) : 1.0;
    this._applyBusGain('music', options.immediate === true);
    return this._musicDuckFactor;
  }

  getEffectiveAudibleGain(busId) {
    this._assertValidBus(busId);
    if (this._mutes.get('master')) return 0.0;
    const masterVol = this._volumes.get('master');
    if (busId === 'master') return masterVol;
    if (this._mutes.get(busId)) return 0.0;
    const childVol = this._volumes.get(busId);
    const duck = busId === 'music' ? this._musicDuckFactor : 1.0;
    return Number((masterVol * childVol * duck).toFixed(6));
  }

  getSnapshot() {
    const buses = {};
    for (const busId of SOUND_BUS_IDS) {
      buses[busId] = {
        volume: this._volumes.get(busId),
        muted: this._mutes.get(busId),
        effectiveGain: this.getEffectiveAudibleGain(busId),
      };
    }
    return {
      contractVersion: this.contractVersion,
      contextState: this.ctx ? this.ctx.state : 'closed',
      isHeadlessBackend: Boolean(this.ctx && this.ctx.isDeterministicHeadless),
      busCount: this._busNodes.size,
      musicDuckFactor: this._musicDuckFactor,
      buses,
    };
  }

  async dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const node of this._busNodes.values()) {
      try {
        node.disconnect();
      } catch (_err) {
        // Ignore already disconnected node
      }
    }
    if (this.masterLimiter) {
      try {
        this.masterLimiter.disconnect();
      } catch (_err) {
        // Ignore
      }
      this.masterLimiter = null;
    }
    this._busNodes.clear();
    if (this._ownsContext && this.ctx && this.ctx.state !== 'closed' && typeof this.ctx.close === 'function') {
      await this.ctx.close();
    }
  }
}

export default SoundBusGraph;
