/**
 * @file src/audio/LegacyAudioAdapter.js
 * Bridges legacy procedural synthesizers (`ProceduralAudio3D`, `ProceduralFantasyAudio`,
 * and external instrument synths such as `BardicMusicAndInstruments3D`) onto the single
 * authoritative `AudioService` and 6-channel `SoundBusGraph` (WP-05-01).
 *
 * Prevents duplicate `new AudioContext()` creation and inhibits legacy independent
 * chamber-score timers from playing competing BGM alongside `AudioService.transitionSceneMusic`.
 */

import { AudioService } from './AudioService.js';

const SCENE_TO_LEGACY_MOOD = Object.freeze({
  title: 'title',
  gorge: 'explore',
  mill_gorge: 'explore',
  capital: 'explore',
  royal_capital: 'explore',
  pelagic: 'explore',
  ocean: 'explore',
  tavern: 'camp',
  camp: 'camp',
  combat: 'combat',
  dungeon: 'sanctum',
  sanctum: 'sanctum',
});

export class LegacyAudioAdapter {
  /**
   * @param {object} legacyAudio - Instance of ProceduralAudio3D, ProceduralFantasyAudio, or instrument synth
   * @param {AudioService} audioService - Authoritative AudioService owning the 6-channel SoundBusGraph
   */
  constructor(legacyAudio, audioService) {
    if (!legacyAudio || typeof legacyAudio !== 'object') {
      throw new TypeError('LegacyAudioAdapter requires a legacy audio synth object');
    }
    if (!(audioService instanceof AudioService)) {
      throw new TypeError('LegacyAudioAdapter requires an AudioService instance');
    }

    this.legacyAudio = legacyAudio;
    this.audioService = audioService;
    this._syncingFromService = false;
    this._disposed = false;
    this._redirectedSetMoodCalls = 0;
    this._redirectedUnlockCalls = 0;

    this._bindLegacyInstance();
    this.audioService.registerLegacyAdapter(this);
  }

  _bindLegacyInstance() {
    const leg = this.legacyAudio;
    const svc = this.audioService;

    if (typeof leg.attachToAudioService === 'function') {
      leg.attachToAudioService(svc);
    } else {
      leg._injectedAudioContext = svc.audioContext;
      leg._ownsAudioContext = false;
      leg._attachedAudioService = svc;
    }

    // Intercept setMusicMood so legacy callers trigger AudioService.transitionSceneMusic
    if (typeof leg.setMusicMood === 'function' && !leg._wp0501MoodWrapped) {
      const origSetMusicMood = leg.setMusicMood.bind(leg);
      leg._wp0501OrigSetMusicMood = origSetMusicMood;
      leg._wp0501MoodWrapped = true;

      leg.setMusicMood = (mood, fadeMs = 450) => {
        if (this._syncingFromService || this._disposed) {
          return origSetMusicMood(mood);
        }
        this._redirectedSetMoodCalls += 1;
        svc.transitionSceneMusic(String(mood || 'explore'), fadeMs);
        return leg.currentMood;
      };
    }

    // Intercept unlock so legacy callers share AudioService's single AudioContext
    if (typeof leg.unlock === 'function' && !leg._wp0501UnlockWrapped) {
      const origUnlock = leg.unlock.bind(leg);
      leg._wp0501OrigUnlock = origUnlock;
      leg._wp0501UnlockWrapped = true;

      leg.unlock = () => {
        this._redirectedUnlockCalls += 1;
        svc.unlockOnUserGesture();
        return origUnlock(svc.audioContext);
      };
    }
  }

  onServiceUnlocked() {
    if (this._disposed) return;
    const leg = this.legacyAudio;
    if (leg && !leg.unlocked && typeof leg._wp0501OrigUnlock === 'function') {
      leg._wp0501OrigUnlock(this.audioService.audioContext);
    }
    this._rebindLegacyBusOutputs();
  }

  _rebindLegacyBusOutputs() {
    const leg = this.legacyAudio;
    const graph = this.audioService.busGraph;
    if (!leg || !graph || graph.disposed) return;

    // Stop legacy private chamber-score scheduler so only AudioService's BGM engine plays score voices
    if (leg._schedulerTimer) {
      clearInterval(leg._schedulerTimer);
      leg._schedulerTimer = null;
    }

    // Route legacy child buses directly into SoundBusGraph's 6 canonical buses
    try {
      if (leg.masterGain && typeof leg.masterGain.disconnect === 'function') {
        leg.masterGain.disconnect();
        leg.masterGain.connect(graph.getBusNode('master'));
      }
      if (leg.musicGain && typeof leg.musicGain.disconnect === 'function') {
        leg.musicGain.disconnect();
        leg.musicGain.connect(graph.getBusNode('music'));
      }
      if (leg.ambientGain && typeof leg.ambientGain.disconnect === 'function') {
        leg.ambientGain.disconnect();
        leg.ambientGain.connect(graph.getBusNode('ambient'));
      }
      if (leg.sfxGain && typeof leg.sfxGain.disconnect === 'function') {
        leg.sfxGain.disconnect();
        leg.sfxGain.connect(graph.getBusNode('sfx'));
      }
      leg.dialogueGain = graph.getBusNode('dialogue');
      leg.instrumentGain = graph.getBusNode('instrument');
    } catch (_err) {
      // Partial mock contexts without full node graph ignore safely
    }
  }

  syncSceneMoodFromService(trackId) {
    if (this._disposed || !this.legacyAudio) return;
    const mappedMood = trackId ? (SCENE_TO_LEGACY_MOOD[trackId] || 'explore') : 'title';
    this._syncingFromService = true;
    try {
      if (typeof this.legacyAudio._wp0501OrigSetMusicMood === 'function') {
        this.legacyAudio._wp0501OrigSetMusicMood(mappedMood);
      } else {
        this.legacyAudio.currentMood = mappedMood;
      }
    } finally {
      this._syncingFromService = false;
    }
  }

  getInstrumentBusDestination() {
    return {
      audioContext: this.audioService.audioContext,
      destinationNode: this.audioService.getBusNode('instrument'),
    };
  }

  getAuditTelemetry() {
    return {
      sharedSameAudioContext: this.legacyAudio.ctx === null || this.legacyAudio.ctx === this.audioService.audioContext,
      legacyPrivateScoreTimerActive: Boolean(this.legacyAudio._schedulerTimer),
      redirectedSetMoodCalls: this._redirectedSetMoodCalls,
      redirectedUnlockCalls: this._redirectedUnlockCalls,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this.legacyAudio && typeof this.legacyAudio.dispose === 'function') {
      this.legacyAudio._ownsAudioContext = false;
      this.legacyAudio.dispose();
    }
  }
}

export function bindLegacyAudioToService(legacyAudio, audioService) {
  return new LegacyAudioAdapter(legacyAudio, audioService);
}

export default LegacyAudioAdapter;
