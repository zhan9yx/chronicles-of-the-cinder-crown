/**
 * @file src/audio/index.js
 * Public ESM barrel for the unified audio subsystem (`AudioService`, 6-channel
 * `SoundBusGraph`, `LegacyAudioAdapter`, and 100% backward-compatible procedural
 * soundscape exports).
 */

export {
  CONTRACT_VERSION,
  SOUND_BUS_IDS,
  CHILD_SOUND_BUS_IDS,
  DEFAULT_BUS_VOLUMES,
  DeterministicHeadlessAudioContext,
  resolveOrCreateAudioContext,
  SoundBusGraph,
} from './SoundBusGraph.js';

export {
  CANONICAL_SCENE_MUSIC_PROFILES,
  AudioService,
  createAudioService,
  getSharedAudioService,
} from './AudioService.js';

export {
  LegacyAudioAdapter,
  bindLegacyAudioToService,
} from './LegacyAudioAdapter.js';

export * from './ProceduralAudio3D.js';
export {
  HOSTILE_AUDIO_FACTION_PROFILES,
  TERRAIN_SOUNDSCAPE_PRESETS,
  resolveHostileAudioProfile,
  classifyTerrainSoundscapePreset,
  ProceduralFantasyAudio,
} from './ProceduralFantasyAudio.js';
