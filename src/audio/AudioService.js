/**
 * @file src/audio/AudioService.js
 * Single authoritative application-level AudioService for Chronicles of the Cinder Crown
 * (WP-05-01, contractVersion = 1).
 *
 * Responsibilities:
 * - Guarantees one primary SoundBusGraph (master -> { music, ambient, sfx, dialogue, instrument })
 *   and one AudioContext per application instance.
 * - Enforces the Single-Active-BGM Crossfade Iron Law:
 *   `transitionSceneMusic(trackId, fadeMs)` smoothly fades out the outgoing BGM oscillator voice
 *   to zero and stops/disconnects its nodes at the split boundary before the incoming BGM voice
 *   ramps up, cancelling any superseded in-flight fades immediately. Across 50+ rapid or
 *   staggered scene switches, active and sounding BGM track counts remain strictly <= 1 with
 *   zero multi-song cacophony and zero leaked audio nodes.
 * - Deterministic `dispose()` closes and disconnects 100% of active/retiring tracks, ambient
 *   loops, SFX/dialogue/instrument voices, and attached legacy adapters.
 */

import {
  CONTRACT_VERSION,
  SOUND_BUS_IDS,
  SoundBusGraph,
} from './SoundBusGraph.js';

export const CANONICAL_SCENE_MUSIC_PROFILES = Object.freeze({
  title: Object.freeze({
    id: 'title',
    rootHz: 146.83, // D3 Dorian chamber prelude
    fifthHz: 220.00,
    colorHz: 293.66,
    waveform: 'triangle',
    padGain: 0.22,
  }),
  gorge: Object.freeze({
    id: 'gorge',
    rootHz: 164.81, // E3 Mill Gorge pastoral
    fifthHz: 246.94,
    colorHz: 329.63,
    waveform: 'sine',
    padGain: 0.20,
  }),
  mill_gorge: Object.freeze({
    id: 'mill_gorge',
    rootHz: 164.81,
    fifthHz: 246.94,
    colorHz: 329.63,
    waveform: 'sine',
    padGain: 0.20,
  }),
  capital: Object.freeze({
    id: 'capital',
    rootHz: 174.61, // F3 Ravencrown royal fanfare drone
    fifthHz: 261.63,
    colorHz: 349.23,
    waveform: 'triangle',
    padGain: 0.23,
  }),
  royal_capital: Object.freeze({
    id: 'royal_capital',
    rootHz: 174.61,
    fifthHz: 261.63,
    colorHz: 349.23,
    waveform: 'triangle',
    padGain: 0.23,
  }),
  combat: Object.freeze({
    id: 'combat',
    rootHz: 110.00, // A2 tactical battle ostinato
    fifthHz: 164.81,
    colorHz: 207.65,
    waveform: 'sawtooth',
    padGain: 0.24,
  }),
  dungeon: Object.freeze({
    id: 'dungeon',
    rootHz: 98.00, // G2 subterranean labyrinth tension
    fifthHz: 146.83,
    colorHz: 174.61,
    waveform: 'triangle',
    padGain: 0.19,
  }),
  pelagic: Object.freeze({
    id: 'pelagic',
    rootHz: 130.81, // C3 open-sea voyage swell
    fifthHz: 196.00,
    colorHz: 261.63,
    waveform: 'sine',
    padGain: 0.21,
  }),
  ocean: Object.freeze({
    id: 'ocean',
    rootHz: 130.81,
    fifthHz: 196.00,
    colorHz: 261.63,
    waveform: 'sine',
    padGain: 0.21,
  }),
  tavern: Object.freeze({
    id: 'tavern',
    rootHz: 196.00, // G3 warm hearth lute mode
    fifthHz: 293.66,
    colorHz: 392.00,
    waveform: 'triangle',
    padGain: 0.20,
  }),
  camp: Object.freeze({
    id: 'camp',
    rootHz: 146.83,
    fifthHz: 220.00,
    colorHz: 277.18,
    waveform: 'sine',
    padGain: 0.18,
  }),
  sanctum: Object.freeze({
    id: 'sanctum',
    rootHz: 138.59,
    fifthHz: 207.65,
    colorHz: 277.18,
    waveform: 'sine',
    padGain: 0.19,
  }),
});

/** @type {Map<string, AudioService>} */
const _SHARED_APP_SERVICES = new Map();

function resolveTrackProfile(trackId) {
  const key = String(trackId || '').trim().toLowerCase();
  if (!key || key === 'none' || key === 'silence' || key === 'off') {
    return null;
  }
  if (CANONICAL_SCENE_MUSIC_PROFILES[key]) {
    return CANONICAL_SCENE_MUSIC_PROFILES[key];
  }
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const scaleRoots = [130.81, 146.83, 164.81, 174.61, 196.00, 220.00];
  const rootHz = scaleRoots[hash % scaleRoots.length];
  return {
    id: key,
    rootHz,
    fifthHz: Number((rootHz * 1.5).toFixed(2)),
    colorHz: Number((rootHz * 2.0).toFixed(2)),
    waveform: 'triangle',
    padGain: 0.20,
  };
}

export class AudioService {
  /**
   * @param {object} [options]
   * @param {string} [options.appInstanceId='default']
   * @param {SoundBusGraph} [options.busGraph]
   * @param {object} [options.audioContext]
   * @param {boolean} [options.preferHeadless]
   * @param {Record<string, number>} [options.initialVolumes]
   * @param {Record<string, boolean>} [options.initialMutes]
   * @param {boolean} [options.autoUnlock=false]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.appInstanceId =
      typeof options.appInstanceId === 'string' && options.appInstanceId.trim().length > 0
        ? options.appInstanceId.trim()
        : 'default';

    this.busGraph =
      options.busGraph instanceof SoundBusGraph
        ? options.busGraph
        : new SoundBusGraph({
            audioContext: options.audioContext,
            preferHeadless: options.preferHeadless,
            initialVolumes: options.initialVolumes,
            initialMutes: options.initialMutes,
          });
    this._ownsBusGraph = !(options.busGraph instanceof SoundBusGraph);

    this.unlocked = false;
    this._disposed = false;
    this._bgmInstanceSeq = 0;
    this._transitionCount = 0;
    this._destroyedBgmTrackCount = 0;

    /** @type {object | null} */
    this._currentBgmHandle = null;
    /** @type {object | null} */
    this._retiringBgmHandle = null;
    /** @type {ReturnType<typeof setTimeout> | null} */
    this._retireTimer = null;

    /** @type {Map<string, object>} */
    this._ambientHandles = new Map();
    /** @type {Set<object>} */
    this._oneShotHandles = new Set();
    /** @type {Set<object>} */
    this._legacyAdapters = new Set();

    if (options.autoUnlock === true) {
      this.unlockOnUserGesture();
    }
  }

  static getShared(appInstanceId = 'default', options = {}) {
    const key =
      typeof appInstanceId === 'string' && appInstanceId.trim().length > 0
        ? appInstanceId.trim()
        : 'default';
    let existing = _SHARED_APP_SERVICES.get(key);
    if (!existing || existing.disposed) {
      existing = new AudioService({ ...options, appInstanceId: key });
      _SHARED_APP_SERVICES.set(key, existing);
    }
    return existing;
  }

  static clearSharedRegistry() {
    _SHARED_APP_SERVICES.clear();
  }

  get audioContext() {
    return this.busGraph ? this.busGraph.ctx : null;
  }

  get disposed() {
    return this._disposed;
  }

  get currentTrackId() {
    return this._currentBgmHandle ? this._currentBgmHandle.trackId : null;
  }

  /**
   * Unlocks the underlying AudioContext on user gesture (pointerdown / keydown / click).
   * Safe to invoke repeatedly; never creates duplicate AudioContexts.
   */
  unlockOnUserGesture() {
    if (this._disposed) return false;
    if (this._unlocking) return true;
    const ctx = this.audioContext;
    if (!ctx || ctx.state === 'closed') return false;

    this._unlocking = true;
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        if (ctx.isDeterministicHeadless) {
          ctx.state = 'running';
        }
      }
      this.unlocked = true;

      for (const adapter of this._legacyAdapters) {
        if (adapter && typeof adapter.onServiceUnlocked === 'function') {
          adapter.onServiceUnlocked();
        }
      }
      return true;
    } finally {
      this._unlocking = false;
    }
  }

  unlock() {
    return this.unlockOnUserGesture();
  }

  setBusVolume(busId, volume, options = {}) {
    return this.busGraph.setBusVolume(busId, volume, options);
  }

  getBusVolume(busId) {
    return this.busGraph.getBusVolume(busId);
  }

  setBusMuted(busId, muted, options = {}) {
    return this.busGraph.setBusMuted(busId, muted, options);
  }

  isBusMuted(busId) {
    return this.busGraph.isBusMuted(busId);
  }

  getBusNode(busId) {
    return this.busGraph.getBusNode(busId);
  }

  registerLegacyAdapter(adapter) {
    if (adapter && !this._disposed) {
      this._legacyAdapters.add(adapter);
      if (this.unlocked && typeof adapter.onServiceUnlocked === 'function') {
        adapter.onServiceUnlocked();
      }
    }
    return adapter;
  }

  _clearRetireTimer() {
    if (this._retireTimer !== null) {
      clearTimeout(this._retireTimer);
      this._retireTimer = null;
    }
  }

  _destroyBgmHandle(handle) {
    if (!handle || handle.destroyed) return;
    handle.destroyed = true;
    handle.state = 'destroyed';
    const now = Number(this.audioContext?.currentTime) || 0;

    for (const osc of handle.oscillators) {
      try {
        osc.onended = null;
        if (osc.started !== false) {
          osc.stop(now);
        }
      } catch (_err) {
        // Already stopped
      }
      try {
        osc.disconnect();
      } catch (_err) {
        // Ignore
      }
    }

    if (handle.filterNode) {
      try {
        handle.filterNode.disconnect();
      } catch (_err) {
        // Ignore
      }
    }

    if (handle.gainNode) {
      try {
        handle.gainNode.disconnect();
      } catch (_err) {
        // Ignore
      }
    }

    this._destroyedBgmTrackCount += 1;
    if (this._retiringBgmHandle === handle) {
      this._retiringBgmHandle = null;
    }
    if (this._currentBgmHandle === handle) {
      this._currentBgmHandle = null;
    }
  }

  _spawnBgmHandle(profile, startTimeSec, fadeInEndSec) {
    const ctx = this.audioContext;
    const musicBus = this.busGraph.getBusNode('music');
    const instanceId = `bgm_${++this._bgmInstanceSeq}_${profile.id}`;

    const gainNode = ctx.createGain();
    const filterNode = ctx.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.setValueAtTime(1650, startTimeSec);

    const targetPadGain = profile.padGain;
    if (fadeInEndSec > startTimeSec + 1e-5) {
      gainNode.gain.setValueAtTime(0.0001, startTimeSec);
      gainNode.gain.linearRampToValueAtTime(targetPadGain, fadeInEndSec);
    } else {
      gainNode.gain.setValueAtTime(targetPadGain, startTimeSec);
    }

    filterNode.connect(gainNode);
    gainNode.connect(musicBus);

    const freqs = [profile.rootHz, profile.fifthHz, profile.colorHz];
    const oscillators = [];
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? profile.waveform : 'sine';
      osc.frequency.setValueAtTime(freqs[i], startTimeSec);
      if (osc.detune) {
        osc.detune.setValueAtTime((i - 1) * 3.5, startTimeSec);
      }
      osc.connect(filterNode);
      osc.start(startTimeSec);
      oscillators.push(osc);
    }

    return {
      instanceId,
      trackId: profile.id,
      profile,
      state: 'active',
      destroyed: false,
      startTimeSec,
      fadeInEndSec,
      stopTimeSec: null,
      targetGain: targetPadGain,
      gainNode,
      filterNode,
      oscillators,
    };
  }

  /**
   * Transitions background music to `trackId` over `fadeMs` milliseconds while strictly
   * maintaining active BGM instances <= 1 and sounding BGM tracks <= 1 at all times.
   *
   * @param {string | null} trackId
   * @param {number} [fadeMs=600]
   * @param {object} [options]
   */
  transitionSceneMusic(trackId, fadeMs = 600, options = {}) {
    if (this._disposed) {
      return { ok: false, reason: 'AUDIO_SERVICE_DISPOSED', activeBgmCount: 0 };
    }
    if (!this.unlocked) {
      this.unlockOnUserGesture();
    }

    const ctx = this.audioContext;
    if (!ctx || ctx.state === 'closed') {
      return { ok: false, reason: 'AUDIO_CONTEXT_CLOSED', activeBgmCount: 0 };
    }

    const profile = resolveTrackProfile(trackId);
    const normalizedId = profile ? profile.id : null;

    // Idempotent same-track check when already playing the requested scene BGM
    if (
      normalizedId !== null &&
      this._currentBgmHandle &&
      !this._currentBgmHandle.destroyed &&
      this._currentBgmHandle.trackId === normalizedId &&
      options.forceRestart !== true
    ) {
      return {
        ok: true,
        idempotentSameTrack: true,
        trackId: normalizedId,
        instanceId: this._currentBgmHandle.instanceId,
        activeBgmCount: this.getActiveBgmCount(),
        soundingBgmTrackCount: this.getSoundingBgmTrackCount(),
      };
    }

    this._transitionCount += 1;
    this._clearRetireTimer();

    const now = Number(ctx.currentTime) || 0;
    const totalFadeSec = Math.max(0, Number(fadeMs) || 0) / 1000;

    // 1. Immediately finalize & destroy any older retiring track so fading tracks NEVER accumulate (> 1)
    if (this._retiringBgmHandle) {
      this._destroyBgmHandle(this._retiringBgmHandle);
    }

    // 2. Handle currently active BGM handle:
    //    - If it hadn't even started sounding yet (rapid back-to-back scene switches!), destroy immediately.
    //    - Otherwise ramp its gain smoothly to 0 over fadeOutSec and stop oscillators at splitTimeSec.
    let splitTimeSec = now;
    const outgoing = this._currentBgmHandle;
    this._currentBgmHandle = null;

    if (outgoing && !outgoing.destroyed) {
      const outgoingAlreadySounding = now >= outgoing.startTimeSec - 1e-6;
      if (!outgoingAlreadySounding || totalFadeSec <= 1e-4) {
        this._destroyBgmHandle(outgoing);
      } else {
        const fadeOutSec = normalizedId === null ? totalFadeSec : totalFadeSec * 0.5;
        splitTimeSec = Number((now + fadeOutSec).toFixed(6));
        outgoing.state = 'fading_out';
        outgoing.stopTimeSec = splitTimeSec;

        const curGain = typeof outgoing.gainNode.gain.getValueAtTime === 'function'
          ? outgoing.gainNode.gain.getValueAtTime(now)
          : outgoing.gainNode.gain.value;
        if (typeof outgoing.gainNode.gain.cancelScheduledValues === 'function') {
          outgoing.gainNode.gain.cancelScheduledValues(now);
        }
        outgoing.gainNode.gain.setValueAtTime(Math.max(0.0001, curGain), now);
        outgoing.gainNode.gain.linearRampToValueAtTime(0.0001, splitTimeSec);

        for (let i = 0; i < outgoing.oscillators.length; i += 1) {
          const osc = outgoing.oscillators[i];
          if (i === 0) {
            osc.onended = () => {
              this._destroyBgmHandle(outgoing);
            };
          }
          try {
            osc.stop(splitTimeSec);
          } catch (_err) {
            // Ignore
          }
        }

        this._retiringBgmHandle = outgoing;
        const wallCleanupMs = Math.max(4, Math.ceil(fadeOutSec * 1000) + 8);
        this._retireTimer = setTimeout(() => {
          this._retireTimer = null;
          if (ctx.isDeterministicHeadless && ctx.currentTime < splitTimeSec) {
            ctx.advanceTimeSec(splitTimeSec - ctx.currentTime + 0.001);
          }
          if (this._retiringBgmHandle === outgoing) {
            this._destroyBgmHandle(outgoing);
          }
        }, wallCleanupMs);
        if (this._retireTimer && typeof this._retireTimer.unref === 'function') {
          this._retireTimer.unref();
        }
      }
    }

    // 3. Spawn incoming track starting at splitTimeSec (zero overlap with outgoing track!)
    if (profile !== null) {
      const fadeInSec = splitTimeSec > now ? totalFadeSec * 0.5 : totalFadeSec;
      const fadeInEndSec = Number((splitTimeSec + fadeInSec).toFixed(6));
      this._currentBgmHandle = this._spawnBgmHandle(profile, splitTimeSec, fadeInEndSec);
    }

    // Notify any attached legacy procedural score engines to align mood without opening secondary score voices
    for (const adapter of this._legacyAdapters) {
      if (adapter && typeof adapter.syncSceneMoodFromService === 'function') {
        adapter.syncSceneMoodFromService(normalizedId);
      }
    }

    return {
      ok: true,
      trackId: normalizedId,
      instanceId: this._currentBgmHandle ? this._currentBgmHandle.instanceId : null,
      fadeMs: Math.max(0, Number(fadeMs) || 0),
      splitTimeSec,
      activeBgmCount: this.getActiveBgmCount(),
      soundingBgmTrackCount: this.getSoundingBgmTrackCount(),
    };
  }

  /**
   * Advances deterministic headless simulation time by `deltaMs` and flushes any completed fades.
   */
  advanceTimeMs(deltaMs) {
    const ctx = this.audioContext;
    if (ctx && typeof ctx.advanceTimeMs === 'function') {
      ctx.advanceTimeMs(deltaMs);
    }
    if (
      this._retiringBgmHandle &&
      !this._retiringBgmHandle.destroyed &&
      this._retiringBgmHandle.stopTimeSec !== null &&
      (Number(ctx?.currentTime) || 0) >= this._retiringBgmHandle.stopTimeSec - 1e-6
    ) {
      this._clearRetireTimer();
      this._destroyBgmHandle(this._retiringBgmHandle);
    }
    return Number(ctx?.currentTime) || 0;
  }

  /**
   * Trigger a one-shot sound cue routed strictly to `sfx`, `dialogue`, or `instrument`.
   */
  playBusToneCue(busId, { frequencyHz = 440, durationMs = 120, gain = 0.25, waveform = 'triangle' } = {}) {
    if (this._disposed) return { played: false, reason: 'DISPOSED' };
    if (!['sfx', 'dialogue', 'instrument', 'ambient'].includes(busId)) {
      throw new RangeError(`playBusToneCue busId must be sfx, dialogue, instrument, or ambient`);
    }
    if (!this.unlocked) this.unlockOnUserGesture();
    const ctx = this.audioContext;
    if (!ctx || ctx.state === 'closed') return { played: false, reason: 'CONTEXT_CLOSED' };

    const now = Number(ctx.currentTime) || 0;
    const durSec = Math.max(0.015, (Number(durationMs) || 120) / 1000);
    const busNode = this.busGraph.getBusNode(busId);

    const osc = ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.setValueAtTime(Math.max(20, Number(frequencyHz) || 440), now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, Math.min(1.0, Number(gain) || 0.25)), now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(env);
    env.connect(busNode);

    const handle = { busId, osc, env, cleaned: false };
    this._oneShotHandles.add(handle);
    osc.onended = () => {
      if (handle.cleaned) return;
      handle.cleaned = true;
      try { osc.disconnect(); } catch (_e) {}
      try { env.disconnect(); } catch (_e) {}
      this._oneShotHandles.delete(handle);
    };

    osc.start(now);
    osc.stop(now + durSec + 0.005);
    return { played: true, busId, durationMs: durSec * 1000 };
  }

  playSfx(cueId, options = {}) {
    return { cueId: String(cueId || 'sfx'), ...this.playBusToneCue('sfx', options) };
  }

  playDialogueCue(cueId, options = {}) {
    return { cueId: String(cueId || 'dialogue'), ...this.playBusToneCue('dialogue', options) };
  }

  playInstrumentNote(noteId, options = {}) {
    return { noteId: String(noteId || 'note'), ...this.playBusToneCue('instrument', options) };
  }

  setAmbientLoop(layerId, { active = true, frequencyHz = 110, gain = 0.12 } = {}) {
    if (this._disposed) return false;
    const key = String(layerId || 'default_ambient').trim();
    const existing = this._ambientHandles.get(key);

    if (!active) {
      if (existing) {
        this._stopAmbientHandle(existing);
        this._ambientHandles.delete(key);
      }
      return true;
    }

    if (!this.unlocked) this.unlockOnUserGesture();
    const ctx = this.audioContext;
    if (!ctx || ctx.state === 'closed') return false;

    if (existing) {
      existing.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, gain)), Number(ctx.currentTime) || 0);
      return true;
    }

    const now = Number(ctx.currentTime) || 0;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(24, Number(frequencyHz) || 110), now);
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, gain)), now);

    osc.connect(gainNode);
    gainNode.connect(this.busGraph.getBusNode('ambient'));
    osc.start(now);

    this._ambientHandles.set(key, { key, osc, gainNode });
    return true;
  }

  _stopAmbientHandle(handle) {
    if (!handle) return;
    const now = Number(this.audioContext?.currentTime) || 0;
    try { handle.osc.stop(now); } catch (_e) {}
    try { handle.osc.disconnect(); } catch (_e) {}
    try { handle.gainNode.disconnect(); } catch (_e) {}
  }

  getActiveBgmCount() {
    return this._currentBgmHandle && !this._currentBgmHandle.destroyed ? 1 : 0;
  }

  getRetiringBgmCount() {
    return this._retiringBgmHandle && !this._retiringBgmHandle.destroyed ? 1 : 0;
  }

  /**
   * Returns exact count of BGM tracks whose oscillators are actively sounding at `ctx.currentTime`.
   * Guaranteed <= 1 at every timestamp t.
   */
  getSoundingBgmTrackCount() {
    const ctx = this.audioContext;
    if (!ctx || ctx.state === 'closed') return 0;
    const t = Number(ctx.currentTime) || 0;
    let count = 0;

    for (const h of [this._retiringBgmHandle, this._currentBgmHandle]) {
      if (!h || h.destroyed) continue;
      const started = t >= h.startTimeSec - 1e-6;
      const notStopped = h.stopTimeSec === null || t < h.stopTimeSec - 1e-6;
      if (started && notStopped) {
        count += 1;
      }
    }
    return count;
  }

  getActiveBgmTrack() {
    const h = this._currentBgmHandle;
    if (!h || h.destroyed) return null;
    return Object.freeze({
      instanceId: h.instanceId,
      trackId: h.trackId,
      state: h.state,
      startTimeSec: h.startTimeSec,
      oscillatorCount: h.oscillators.length,
    });
  }

  getStats() {
    const ctxStats =
      this.audioContext && typeof this.audioContext.getStats === 'function'
        ? this.audioContext.getStats()
        : null;
    return {
      contractVersion: this.contractVersion,
      appInstanceId: this.appInstanceId,
      unlocked: this.unlocked,
      disposed: this._disposed,
      busIds: SOUND_BUS_IDS,
      busCount: SOUND_BUS_IDS.length,
      currentTrackId: this.currentTrackId,
      activeBgmCount: this.getActiveBgmCount(),
      soundingBgmTrackCount: this.getSoundingBgmTrackCount(),
      retiringBgmCount: this.getRetiringBgmCount(),
      totalTransitions: this._transitionCount,
      destroyedBgmTrackCount: this._destroyedBgmTrackCount,
      activeAmbientLoopCount: this._ambientHandles.size,
      activeOneShotCount: this._oneShotHandles.size,
      attachedLegacyAdapters: this._legacyAdapters.size,
      contextStats: ctxStats,
    };
  }

  async dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._clearRetireTimer();

    if (this._retiringBgmHandle) {
      this._destroyBgmHandle(this._retiringBgmHandle);
    }
    if (this._currentBgmHandle) {
      this._destroyBgmHandle(this._currentBgmHandle);
    }

    for (const amb of this._ambientHandles.values()) {
      this._stopAmbientHandle(amb);
    }
    this._ambientHandles.clear();

    const now = Number(this.audioContext?.currentTime) || 0;
    for (const oneShot of Array.from(this._oneShotHandles)) {
      oneShot.cleaned = true;
      try { oneShot.osc.onended = null; } catch (_e) {}
      try { oneShot.osc.stop(now); } catch (_e) {}
      try { oneShot.osc.disconnect(); } catch (_e) {}
      try { oneShot.env.disconnect(); } catch (_e) {}
    }
    this._oneShotHandles.clear();

    for (const adapter of Array.from(this._legacyAdapters)) {
      if (adapter && typeof adapter.dispose === 'function') {
        adapter.dispose();
      }
    }
    this._legacyAdapters.clear();

    if (this._ownsBusGraph && this.busGraph) {
      await this.busGraph.dispose();
    }

    if (_SHARED_APP_SERVICES.get(this.appInstanceId) === this) {
      _SHARED_APP_SERVICES.delete(this.appInstanceId);
    }
    this.unlocked = false;
  }
}

export function createAudioService(options = {}) {
  return new AudioService(options);
}

export function getSharedAudioService(appInstanceId = 'default', options = {}) {
  return AudioService.getShared(appInstanceId, options);
}

export default AudioService;
