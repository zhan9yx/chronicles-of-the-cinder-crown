/**
 * @file src/extensions/companions/InstrumentAudioBridge.js
 * Unified AudioService ('instrument' bus) adapter and deterministic voice-lifecycle
 * registry for Bardic Musical Instruments (WP-05-07).
 *
 * Architectural guarantees:
 * 1. Converges all instrument note and chord playback onto the canonical 'instrument'
 *    bus of an injected AudioService (or explicitly injected AudioContext), NEVER
 *    spawning uncontrolled global AudioContext instances.
 * 2. Tracks every active voice handle per actorId and immediately halts 100% of
 *    in-flight voices, scheduled timers, and WebAudio nodes upon actor performance
 *    cancellation, feature suspension, or session teardown/dispose().
 * 3. Strict hygiene: zero Unicode Emoji, zero spaced middle-dots, named exports.
 */

export const INSTRUMENT_AUDIO_BUS_ID = 'instrument';

function clampNumber(value, minVal, maxVal, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(maxVal, Math.max(minVal, num));
}

function resolveServiceNowSec(audioService, audioContext, internalClockSec) {
  if (audioContext && Number.isFinite(Number(audioContext.currentTime))) {
    return Math.max(0, Number(audioContext.currentTime));
  }
  if (audioService && Number.isFinite(Number(audioService.currentTime))) {
    return Math.max(0, Number(audioService.currentTime));
  }
  if (audioService && typeof audioService.getCurrentTime === 'function') {
    const t = Number(audioService.getCurrentTime());
    if (Number.isFinite(t)) return Math.max(0, t);
  }
  return Math.max(0, Number(internalClockSec) || 0);
}

export class InstrumentAudioBridge {
  constructor(options = {}) {
    this.busId = String(options.busId || INSTRUMENT_AUDIO_BUS_ID);
    this.audioService = options.audioService || null;
    this.audioContext = options.audioContext || null;
    this.allowGlobalAudioContextFallback = options.allowGlobalAudioContextFallback === true;
    this.volume = clampNumber(options.volume ?? options.masterVolume, 0.0, 1.0, 0.58);
    this.muted = Boolean(options.muted);
    this.disposed = false;

    this._internalClockSec = 0;
    this._nextVoiceSeq = 1;
    this._activeVoicesById = new Map();
    this._voiceIdsByActorId = new Map();
    this._busDestinationNode = null;

    this._telemetry = {
      notesTriggered: 0,
      serviceDispatches: 0,
      voicesStoppedEarly: 0,
      globalAudioContextsCreated: 0,
    };

    if (this.audioService) {
      this.bindAudioService(this.audioService);
    }
  }

  bindAudioService(audioService) {
    this.audioService = audioService || null;
    this._busDestinationNode = null;
    if (!this.audioService) {
      return this;
    }

    if (typeof this.audioService.ensureBus === 'function') {
      try {
        this.audioService.ensureBus(this.busId, { volume: this.volume, muted: this.muted });
      } catch (_err) {
        // Optional service bus registration hook
      }
    } else if (typeof this.audioService.registerBus === 'function') {
      try {
        this.audioService.registerBus(this.busId, { volume: this.volume, muted: this.muted });
      } catch (_err) {
        // Optional service bus registration hook
      }
    }

    if (!this.audioContext) {
      if (this.audioService.audioContext) {
        this.audioContext = this.audioService.audioContext;
      } else if (typeof this.audioService.getAudioContext === 'function') {
        this.audioContext = this.audioService.getAudioContext() || null;
      } else if (typeof this.audioService.getContext === 'function') {
        this.audioContext = this.audioService.getContext() || null;
      }
    }

    return this;
  }

  resolveAudioContext(explicitContext = null) {
    if (this.disposed) return null;
    if (explicitContext) {
      this.audioContext = explicitContext;
      return this.audioContext;
    }
    if (this.audioContext) {
      return this.audioContext;
    }
    if (this.audioService) {
      const svcCtx =
        this.audioService.audioContext ||
        (typeof this.audioService.getAudioContext === 'function'
          ? this.audioService.getAudioContext()
          : null) ||
        (typeof this.audioService.getContext === 'function'
          ? this.audioService.getContext()
          : null);
      if (svcCtx) {
        this.audioContext = svcCtx;
        return svcCtx;
      }
      // Bound to a headless or non-WebAudio AudioService: never spawn rogue global AudioContexts
      return null;
    }
    if (this.allowGlobalAudioContextFallback && typeof globalThis !== 'undefined') {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (typeof Ctx === 'function') {
        this.audioContext = new Ctx();
        this._telemetry.globalAudioContextsCreated += 1;
        return this.audioContext;
      }
    }
    return null;
  }

  resolveDestinationNode(ctx) {
    if (!ctx) return null;
    if (this._busDestinationNode && this._busDestinationNode._ctxRef === ctx) {
      return this._busDestinationNode.node;
    }
    let targetNode = null;
    if (this.audioService) {
      if (typeof this.audioService.getBusNode === 'function') {
        targetNode = this.audioService.getBusNode(this.busId);
      } else if (typeof this.audioService.getBus === 'function') {
        const bus = this.audioService.getBus(this.busId);
        targetNode = bus?.inputNode || bus?.gainNode || (typeof bus?.connect === 'function' ? bus : null);
      }
    }
    if (!targetNode && ctx.destination) {
      targetNode = ctx.destination;
    }
    if (targetNode) {
      this._busDestinationNode = { _ctxRef: ctx, node: targetNode };
    }
    return targetNode;
  }

  advanceClock(dtSec) {
    const dt = clampNumber(dtSec, 0, 10, 0);
    this._internalClockSec += dt;
    this.pruneExpiredVoices();
    return this._internalClockSec;
  }

  getNowSec() {
    return resolveServiceNowSec(this.audioService, this.audioContext, this._internalClockSec);
  }

  pruneExpiredVoices(referenceNowSec = null) {
    const nowSec = Number.isFinite(Number(referenceNowSec))
      ? Number(referenceNowSec)
      : this.getNowSec();
    const expiredIds = [];
    for (const [voiceId, rec] of this._activeVoicesById.entries()) {
      // Only auto-prune when clock has genuinely advanced past endsAtSec
      if (nowSec > rec.startedAtSec && nowSec >= rec.endsAtSec) {
        expiredIds.push(voiceId);
      }
    }
    for (let i = 0; i < expiredIds.length; i += 1) {
      this._finalizeVoiceRecord(expiredIds[i], false);
    }
    return expiredIds.length;
  }

  /**
   * Registers and dispatches an instrument voice onto the 'instrument' bus.
   * Returns a handle whose `.registerNode(node)` and `.stop(reason)` allow the physical
   * synthesizer and performance director to sever 100% of active oscillators on cancel/dispose.
   */
  beginVoice(spec = {}) {
    if (this.disposed || this.muted || this.volume <= 0) {
      return {
        voiceId: null,
        active: false,
        muted: true,
        busId: this.busId,
        registerSourceNode() {},
        registerGainNode() {},
        stop() {},
      };
    }

    const actorId = String(spec.actorId || 'player');
    const instrumentId = String(spec.instrumentId || 'oak_lute');
    const midiNote = clampNumber(spec.midiNote, 12, 120, 60);
    const frequencyHz = clampNumber(spec.frequencyHz, 20, 16000, 261.626);
    const durationSec = clampNumber(spec.durationSec, 0.04, 12.0, 0.45);
    const velocity = clampNumber(spec.velocity, 0.05, 1.0, 0.8);
    const nowSec = this.getNowSec();
    const startSec = Number.isFinite(Number(spec.whenSec))
      ? Math.max(nowSec, Number(spec.whenSec))
      : nowSec;
    const endsAtSec = startSec + durationSec;

    this.pruneExpiredVoices(nowSec);

    const voiceId = `inst_voice_${this._nextVoiceSeq++}`;
    let serviceHandle = null;

    if (this.audioService) {
      const payload = Object.freeze({
        voiceId,
        bus: this.busId,
        busId: this.busId,
        channel: this.busId,
        actorId,
        instrumentId,
        midiNote,
        frequencyHz,
        durationSec,
        velocity: Number((velocity * this.volume).toFixed(4)),
        whenSec: startSec,
      });

      if (typeof this.audioService.playInstrumentNote === 'function') {
        serviceHandle = this.audioService.playInstrumentNote(payload);
        this._telemetry.serviceDispatches += 1;
      } else if (typeof this.audioService.playVoice === 'function') {
        serviceHandle = this.audioService.playVoice(this.busId, payload);
        this._telemetry.serviceDispatches += 1;
      } else if (typeof this.audioService.play === 'function') {
        serviceHandle = this.audioService.play(payload);
        this._telemetry.serviceDispatches += 1;
      }
    }

    const record = {
      voiceId,
      busId: this.busId,
      actorId,
      instrumentId,
      midiNote,
      frequencyHz,
      velocity,
      startedAtSec: startSec,
      endsAtSec,
      sourceNodes: [],
      gainNodes: [],
      serviceHandle,
      stopped: false,
      stopReason: null,
    };

    this._activeVoicesById.set(voiceId, record);
    let actorSet = this._voiceIdsByActorId.get(actorId);
    if (!actorSet) {
      actorSet = new Set();
      this._voiceIdsByActorId.set(actorId, actorSet);
    }
    actorSet.add(voiceId);
    this._telemetry.notesTriggered += 1;

    return {
      voiceId,
      active: true,
      muted: false,
      busId: this.busId,
      actorId,
      instrumentId,
      startedAtSec: startSec,
      endsAtSec,
      registerSourceNode: (node) => {
        if (node && !record.stopped) {
          record.sourceNodes.push(node);
        }
      },
      registerGainNode: (node) => {
        if (node && !record.stopped) {
          record.gainNodes.push(node);
        }
      },
      stop: (reason = 'VOICE_STOPPED') => this.stopVoice(voiceId, reason),
    };
  }

  _finalizeVoiceRecord(voiceId, forceHardwareCutoff = true, reason = 'EXPIRED') {
    const rec = this._activeVoicesById.get(voiceId);
    if (!rec) return false;

    this._activeVoicesById.delete(voiceId);
    const actorSet = this._voiceIdsByActorId.get(rec.actorId);
    if (actorSet) {
      actorSet.delete(voiceId);
      if (actorSet.size === 0) {
        this._voiceIdsByActorId.delete(rec.actorId);
      }
    }

    if (rec.stopped) return false;
    rec.stopped = true;
    rec.stopReason = reason;

    if (forceHardwareCutoff) {
      this._telemetry.voicesStoppedEarly += 1;
      for (let i = 0; i < rec.sourceNodes.length; i += 1) {
        const src = rec.sourceNodes[i];
        try {
          if (typeof src.stop === 'function') src.stop(0);
        } catch (_err) {
          // Already stopped or unstarted WebAudio node
        }
        try {
          if (typeof src.disconnect === 'function') src.disconnect();
        } catch (_err) {
          // Ignore disconnect errors on mock nodes
        }
      }
      for (let i = 0; i < rec.gainNodes.length; i += 1) {
        const g = rec.gainNodes[i];
        try {
          if (g.gain && typeof g.gain.cancelScheduledValues === 'function') {
            g.gain.cancelScheduledValues(0);
          }
          if (g.gain && typeof g.gain.setValueAtTime === 'function') {
            g.gain.setValueAtTime(0, 0);
          }
        } catch (_err) {
          // Ignore gain automation reset failures
        }
        try {
          if (typeof g.disconnect === 'function') g.disconnect();
        } catch (_err) {
          // Ignore disconnect errors
        }
      }

      if (rec.serviceHandle) {
        if (typeof rec.serviceHandle.stop === 'function') {
          try {
            rec.serviceHandle.stop(reason);
          } catch (_err) {
            // Ignore service handle stop failure
          }
        } else if (
          this.audioService &&
          typeof this.audioService.stopVoice === 'function'
        ) {
          try {
            this.audioService.stopVoice(rec.serviceHandle, reason);
          } catch (_err) {
            // Ignore service stopVoice failure
          }
        }
      } else if (this.audioService && typeof this.audioService.stopVoice === 'function') {
        try {
          this.audioService.stopVoice(rec.voiceId, reason);
        } catch (_err) {
          // Ignore service stopVoice failure
        }
      }
    }

    rec.sourceNodes.length = 0;
    rec.gainNodes.length = 0;
    return true;
  }

  stopVoice(voiceId, reason = 'VOICE_STOPPED') {
    return this._finalizeVoiceRecord(voiceId, true, reason);
  }

  stopActorVoices(actorId, reason = 'PERFORMANCE_CANCELLED') {
    const id = String(actorId || 'player');
    const actorSet = this._voiceIdsByActorId.get(id);
    if (!actorSet || actorSet.size === 0) return 0;
    const ids = Array.from(actorSet);
    let stoppedCount = 0;
    for (let i = 0; i < ids.length; i += 1) {
      if (this._finalizeVoiceRecord(ids[i], true, reason)) {
        stoppedCount += 1;
      }
    }
    if (this.audioService && typeof this.audioService.stopActorBusVoices === 'function') {
      try {
        this.audioService.stopActorBusVoices(this.busId, id, reason);
      } catch (_err) {
        // Optional AudioService hook
      }
    }
    return stoppedCount;
  }

  stopAllVoices(reason = 'ALL_VOICES_STOPPED') {
    const ids = Array.from(this._activeVoicesById.keys());
    let stoppedCount = 0;
    for (let i = 0; i < ids.length; i += 1) {
      if (this._finalizeVoiceRecord(ids[i], true, reason)) {
        stoppedCount += 1;
      }
    }
    this._activeVoicesById.clear();
    this._voiceIdsByActorId.clear();

    if (this.audioService) {
      if (typeof this.audioService.stopBus === 'function') {
        try {
          this.audioService.stopBus(this.busId, reason);
        } catch (_err) {
          // Optional AudioService hook
        }
      } else if (typeof this.audioService.stopChannel === 'function') {
        try {
          this.audioService.stopChannel(this.busId, reason);
        } catch (_err) {
          // Optional AudioService hook
        }
      }
    }
    return stoppedCount;
  }

  getActiveVoiceCount(actorId = null) {
    this.pruneExpiredVoices();
    if (actorId !== null && actorId !== undefined) {
      const set = this._voiceIdsByActorId.get(String(actorId));
      return set ? set.size : 0;
    }
    return this._activeVoicesById.size;
  }

  setVolume(nextVolume) {
    this.volume = clampNumber(nextVolume, 0.0, 1.0, this.volume);
    if (this.audioService && typeof this.audioService.setBusVolume === 'function') {
      try {
        this.audioService.setBusVolume(this.busId, this.volume);
      } catch (_err) {
        // Optional AudioService hook
      }
    }
    return this.volume;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    if (this.muted) {
      this.stopAllVoices('BUS_MUTED');
    }
    if (this.audioService && typeof this.audioService.setBusMuted === 'function') {
      try {
        this.audioService.setBusMuted(this.busId, this.muted);
      } catch (_err) {
        // Optional AudioService hook
      }
    }
    return this.muted;
  }

  getTelemetry() {
    return Object.freeze({
      busId: this.busId,
      activeVoices: this.getActiveVoiceCount(),
      notesTriggered: this._telemetry.notesTriggered,
      serviceDispatches: this._telemetry.serviceDispatches,
      voicesStoppedEarly: this._telemetry.voicesStoppedEarly,
      globalAudioContextsCreated: this._telemetry.globalAudioContextsCreated,
      muted: this.muted,
      disposed: this.disposed,
    });
  }

  dispose() {
    if (this.disposed) return;
    this.stopAllVoices('BRIDGE_DISPOSED');
    this.disposed = true;
    this._busDestinationNode = null;
    this.audioContext = null;
    this.audioService = null;
  }
}

export function createInstrumentAudioBridge(options = {}) {
  return new InstrumentAudioBridge(options);
}

export default InstrumentAudioBridge;
