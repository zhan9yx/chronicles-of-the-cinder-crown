// src/audio/ProceduralFantasyAudio.js
// Chronicles of the Cinder Crown - Pure Web Audio API Procedural Mountain-Sea Soundscapes,
// Hostile Dark Faction Drone / War-Drum / Funeral-Bell Tension & Mount / Pack-Donkey / Griffon Foley.
// Zero external audio URLs. 100% preserves ProceduralAudio3D exported methods with silent headless fallback.

import {
  ProceduralAudio3D,
  REGIONAL_CULTURAL_SCORE_THEMES,
  V18_ISEKAI_AND_DUNGEON_SCORE_THEMES,
  SURFACE_FOLEY_PROFILES,
  V18_WEATHER_ACOUSTIC_PROFILES,
  SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES,
  resolveV18WeatherAcousticProfile,
  resolveRegionalCulturalThemeId,
  resolveRegionalScoreThemeAt,
  resolveSurfaceFoleyProfile,
  computeSpatial3DAttenuationAndPan,
  V19_SIXTEEN_NATURE_SOUNDSCAPE_SOURCES,
  V19_SPATIAL_FOLEY_AND_AMBIENCE_14,
  V19_ALL_THIRTY_SPATIAL_SOUNDSCAPE_SOURCES,
  BARDIC_BGM_DUCKING_SPEC,
  INDOOR_ROOF_ACOUSTIC_PROFILES,
  resolveIndoorRoofAcousticProfile,
  computeInverseSquare3DWaterGain
} from './ProceduralAudio3D.js';

export {
  ProceduralAudio3D,
  REGIONAL_CULTURAL_SCORE_THEMES,
  V18_ISEKAI_AND_DUNGEON_SCORE_THEMES,
  SURFACE_FOLEY_PROFILES,
  V18_WEATHER_ACOUSTIC_PROFILES,
  SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES,
  resolveV18WeatherAcousticProfile,
  resolveRegionalCulturalThemeId,
  resolveRegionalScoreThemeAt,
  resolveSurfaceFoleyProfile,
  computeSpatial3DAttenuationAndPan,
  V19_SIXTEEN_NATURE_SOUNDSCAPE_SOURCES,
  V19_SPATIAL_FOLEY_AND_AMBIENCE_14,
  V19_ALL_THIRTY_SPATIAL_SOUNDSCAPE_SOURCES,
  BARDIC_BGM_DUCKING_SPEC,
  INDOOR_ROOF_ACOUSTIC_PROFILES,
  resolveIndoorRoofAcousticProfile,
  computeInverseSquare3DWaterGain
};

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function clampRange(value, minVal, maxVal, fallback = minVal) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(minVal, Math.min(maxVal, n));
}

export const HOSTILE_AUDIO_FACTION_PROFILES = Object.freeze({
  cinder_crown_cult: Object.freeze({
    factionId: 'cinder_crown_cult',
    rootHz: 36.71, // D1
    celloHz: 73.42, // D2
    tensionHz: 77.78, // Eb2 Phrygian dark minor second
    fifthHz: 110.0, // A2
    filterCutoffHz: 245,
    percussionMode: 'war_drum_and_ritual_bell',
    drumPitchHz: 68.0,
    bellFundamentalHz: 98.0,
    cadenceIntervalSec: 4.8,
  }),
  redfang_orc_horde: Object.freeze({
    factionId: 'redfang_orc_horde',
    rootHz: 36.71, // D1
    celloHz: 73.42, // D2
    tensionHz: 103.83, // Ab2 tritone war-horn growl
    fifthHz: 110.0, // A2
    filterCutoffHz: 275,
    percussionMode: 'orc_war_drum',
    drumPitchHz: 74.0,
    bellFundamentalHz: 110.0,
    cadenceIntervalSec: 3.9,
  }),
  sunken_bell_scourge: Object.freeze({
    factionId: 'sunken_bell_scourge',
    rootHz: 32.7, // C1 abyssal sub
    celloHz: 65.41, // C2
    tensionHz: 69.3, // Db2 spectral dissonance
    fifthHz: 98.0, // G2
    filterCutoffHz: 205,
    percussionMode: 'undead_funeral_bell',
    drumPitchHz: 58.0,
    bellFundamentalHz: 103.83,
    cadenceIntervalSec: 5.6,
  }),
  frostbone_giant_clan: Object.freeze({
    factionId: 'frostbone_giant_clan',
    rootHz: 34.65, // Db1
    celloHz: 69.3, // Db2
    tensionHz: 103.83, // Ab2 hollow polar fifth
    fifthHz: 138.59, // Db3
    filterCutoffHz: 220,
    percussionMode: 'glacial_drum_and_bell',
    drumPitchHz: 61.74,
    bellFundamentalHz: 116.54,
    cadenceIntervalSec: 5.2,
  }),
  blacksail_corsair_syndicate: Object.freeze({
    factionId: 'blacksail_corsair_syndicate',
    rootHz: 36.71, // D1
    celloHz: 73.42, // D2
    tensionHz: 87.31, // F2 minor third gallows dirge
    fifthHz: 110.0, // A2
    filterCutoffHz: 235,
    percussionMode: 'gallows_bell_and_drum',
    drumPitchHz: 65.41,
    bellFundamentalHz: 110.0,
    cadenceIntervalSec: 4.9,
  }),
});

export const TERRAIN_SOUNDSCAPE_PRESETS = Object.freeze({
  plains: Object.freeze({
    id: 'plains',
    oceanWeight: 0.0,
    volcanoWeight: 0.0,
    alpineWeight: 0.0,
  }),
  ocean_coast: Object.freeze({
    id: 'ocean_coast',
    oceanWeight: 1.0,
    volcanoWeight: 0.0,
    alpineWeight: 0.08,
  }),
  volcanic_caldera: Object.freeze({
    id: 'volcanic_caldera',
    oceanWeight: 0.0,
    volcanoWeight: 1.0,
    alpineWeight: 0.12,
  }),
  alpine_snowfield: Object.freeze({
    id: 'alpine_snowfield',
    oceanWeight: 0.0,
    volcanoWeight: 0.0,
    alpineWeight: 1.0,
  }),
});

export function resolveHostileAudioProfile(factionOrProfileId) {
  const key = String(factionOrProfileId || '').toLowerCase().trim();
  if (HOSTILE_AUDIO_FACTION_PROFILES[key]) {
    return HOSTILE_AUDIO_FACTION_PROFILES[key];
  }
  if (key.includes('redfang') || key.includes('orc') || key.includes('horde') || key.includes('smoke')) {
    return HOSTILE_AUDIO_FACTION_PROFILES.redfang_orc_horde;
  }
  if (
    key.includes('sunken') ||
    key.includes('bell') ||
    key.includes('scourge') ||
    key.includes('necro') ||
    key.includes('undead') ||
    key.includes('grave')
  ) {
    return HOSTILE_AUDIO_FACTION_PROFILES.sunken_bell_scourge;
  }
  if (key.includes('frost') || key.includes('giant') || key.includes('polar') || key.includes('blizzard')) {
    return HOSTILE_AUDIO_FACTION_PROFILES.frostbone_giant_clan;
  }
  if (key.includes('blacksail') || key.includes('corsair') || key.includes('gallows') || key.includes('pirate')) {
    return HOSTILE_AUDIO_FACTION_PROFILES.blacksail_corsair_syndicate;
  }
  return HOSTILE_AUDIO_FACTION_PROFILES.cinder_crown_cult;
}

export function classifyTerrainSoundscapePreset(landformType) {
  const raw = String(landformType || '').toLowerCase().trim();
  if (!raw) return TERRAIN_SOUNDSCAPE_PRESETS.plains;
  if (
    raw.includes('ocean') ||
    raw.includes('coast') ||
    raw.includes('bay') ||
    raw.includes('harbor') ||
    raw.includes('sea') ||
    raw.includes('shoal') ||
    raw.includes('delta') ||
    raw.includes('fjord') ||
    raw.includes('beach')
  ) {
    return TERRAIN_SOUNDSCAPE_PRESETS.ocean_coast;
  }
  if (
    raw.includes('volcan') ||
    raw.includes('caldera') ||
    raw.includes('magma') ||
    raw.includes('lava') ||
    raw.includes('abyssal_crag')
  ) {
    return TERRAIN_SOUNDSCAPE_PRESETS.volcanic_caldera;
  }
  if (
    raw.includes('snow') ||
    raw.includes('alpine') ||
    raw.includes('glacier') ||
    raw.includes('cirque') ||
    raw.includes('peak') ||
    raw.includes('plateau') ||
    raw.includes('highland') ||
    raw.includes('frost')
  ) {
    return TERRAIN_SOUNDSCAPE_PRESETS.alpine_snowfield;
  }
  return TERRAIN_SOUNDSCAPE_PRESETS.plains;
}

export class ProceduralFantasyAudio extends ProceduralAudio3D {
  constructor(options = {}) {
    super(options);

    if (options.audioContext) {
      this._injectedAudioContext = options.audioContext;
      this._ownsAudioContext = false;
    }

    this._terrainState = {
      landformType: 'plains',
      presetId: 'plains',
      oceanWeight: 0.0,
      volcanoWeight: 0.0,
      alpineWeight: 0.0,
    };

    this._hostileState = {
      weight: 0.0,
      factionId: 'cinder_crown_cult',
      profileId: 'cinder_crown_cult',
    };

    this._fantasyLayers = null;
    this._fantasyAmbientTimer = null;
    this._nextSeagullTime = 0;
    this._nextMagmaBubbleTime = 0;
    this._nextHostileAccentTime = 0;
    this._hoofStepPhase = 0;
    this._syntheticEventCounters = {
      seagullCries: 0,
      magmaBursts: 0,
      hostileWarDrums: 0,
      funeralBells: 0,
      hoofbeatCadences: 0,
      donkeyBellJingles: 0,
      griffonWingFlaps: 0,
      rainLeafDroplets: 0,
      distantThunderRolls: 0,
      manaAuroraChimes: 0,
      cavernWaterDrips: 0,
      waterwheelSplashes: 0,
    };
    this._nextWeatherThunderTime = 0;
    this._nextAuroraChimeTime = 0;
    this._nextCavernDripTime = 0;
    this._nextWaterwheelSplashTime = 0;

    // V19 30-Source (16 Base Nature/Hearth + 14 Pelagic/Subterranean/Artisan/Civic) Spatial Soundscape State
    this._v19NatureLayers = null;
    this._nextNatureBirdTime = 0;
    this._nextWoodpeckerTime = 0;
    this._nextInsectFrogOwlTime = 0;
    this._nextShipDeckCreakTime = 0;
    this._nextHumanHearthAccentTime = 0;
    this._nextCompanionPetTime = 0;
    this._nextIndoorRoomAccentTime = 0;
    this._nextFireflyNightChorusTime = 0;
    this._nextSailSnapTime = 0;
    this._nextWhaleSpoutTime = 0;
    this._nextSubterraneanRiverDripTime = 0;
    this._nextArtisanFoleyTime = 0;
    this._nextTavernRestaurantTime = 0;
    this._v19NatureState = {
      biome: 'plains',
      hourOfDay: 9.5,
      season: 'spring',
      creekDistanceM: 999,
      waterfallDistanceM: 999,
      waterfallPan: 0,
      coastDistanceM: 999,
      forestDensity: 0.35,
      onShipDeck: false,
      shipSpeedKnots: 0,
      sailTrimRatio: 0,
      dungeonStratumFloor: 0,
      blacksmithDistanceM: 999,
      marketTeastallDistanceM: 999,
      miningNodeDistanceM: 999,
      blastFurnaceDistanceM: 999,
      moltenCrucibleDistanceM: 999,
      alchemyBenchDistanceM: 999,
      dyeWorkshopDistanceM: 999,
      restaurantDistanceM: 999,
      tavernDistanceM: 999,
      auctionHouseDistanceM: 999,
      nearbyBardDistanceM: null,
      companionPetType: null,
      activeSourceWeights: Object.fromEntries(
        Object.keys(V19_ALL_THIRTY_SPATIAL_SOUNDSCAPE_SOURCES).map((k) => [k, 0])
      ),
    };
  }

  unlock(customAudioContext = null) {
    if (customAudioContext) {
      this._injectedAudioContext = customAudioContext;
    }

    if (this._attachedAudioService) {
      this._attachedAudioService.unlockOnUserGesture();
      this._injectedAudioContext = this._attachedAudioService.audioContext;
      this._ownsAudioContext = false;
    }

    if (this._injectedAudioContext && !this.ctx && !this.muted) {
      try {
        this.ctx = this._injectedAudioContext;
        const sharedBus = this._attachedAudioService ? this._attachedAudioService.busGraph : null;
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.masterVolume;
        if (sharedBus && !sharedBus.disposed) {
          this.masterGain.connect(sharedBus.getBusNode('master'));
          this.dialogueGain = sharedBus.getBusNode('dialogue');
          this.instrumentGain = sharedBus.getBusNode('instrument');
        } else {
          this._connectMasterWithDynamicsProtection();
        }

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicVolume;
        this.musicGain.connect(this.masterGain);

        this.bgmScoreBus = this.ctx.createGain();
        this.bgmScoreBus.gain.value = this._bardicDuckingState?.active
          ? BARDIC_BGM_DUCKING_SPEC.duckLinearGain
          : BARDIC_BGM_DUCKING_SPEC.unityLinearGain;
        this.bgmScoreBus.connect(this.musicGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.masterGain);

        this._setupIndoorOcclusionAndHearthBuses();

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.14;
        this.ambientGain.connect(this.exteriorAmbienceBus || this.musicGain);

        this._setupHallReverb();
        this._initAdaptiveLayers();
        this._applyMoodLayerGains(this.currentMood, true);
        if (!this._attachedAudioService) {
          this._startScoreScheduler();
        }
        this.unlocked = true;
      } catch (_err) {
        // Silent headless fallback when a partial mock context omits optional nodes
      }
    } else {
      super.unlock();
    }

    if (this.ctx && this.unlocked && this.ctx.state !== 'closed' && !this._fantasyLayers) {
      this._initFantasySoundscapeLayers();
      this._initV19MultiBiomeNatureLayers();
      this._applyTerrainLayerGains(true);
      this._applyHostileDroneState(true);
      this._startFantasyAmbienceScheduler();
    }
  }

  // =========================================================================
  // 1. Continuous Mountain-Sea Landform Soundscapes & Hostile Dark Drone Graph
  // =========================================================================

  _initFantasySoundscapeLayers() {
    if (!this.ctx || !this.musicGain || this._fantasyLayers) return;

    try {
      const pinkBuf = this._getPinkNoiseBuffer();
      const whiteBuf = this._getWhiteNoiseBuffer();
      if (!pinkBuf || !whiteBuf) return;

      const sources = [];

      // --- Layer A: Southern Coast Tidal Ocean Surf (Wave Swell + Breaker Crest + Shingle Foam) ---
      const oceanBusGain = this.ctx.createGain();
      oceanBusGain.gain.value = 0.0;
      oceanBusGain.connect(this.exteriorAmbienceBus || this.musicGain);

      const oceanPinkSrc = this.ctx.createBufferSource();
      oceanPinkSrc.buffer = pinkBuf;
      oceanPinkSrc.loop = true;
      oceanPinkSrc.playbackRate.value = 0.84;

      const deepSwellLow = this.ctx.createBiquadFilter();
      deepSwellLow.type = 'lowpass';
      deepSwellLow.frequency.value = 185;
      deepSwellLow.Q.value = 0.9;

      const deepSwellGain = this.ctx.createGain();
      deepSwellGain.gain.value = 0.34;

      const breakerBand = this.ctx.createBiquadFilter();
      breakerBand.type = 'bandpass';
      breakerBand.frequency.value = 540;
      breakerBand.Q.value = 0.86;

      const breakerVca = this.ctx.createGain();
      breakerVca.gain.value = 0.24;

      // 0.118 Hz (~8.5s period) tidal wave LFO sweeping breaker cutoff & crash envelope
      const tideLfo = this.ctx.createOscillator();
      tideLfo.type = 'sine';
      tideLfo.frequency.value = 0.118;

      const tideFreqDepth = this.ctx.createGain();
      tideFreqDepth.gain.value = 390;
      tideLfo.connect(tideFreqDepth);
      tideFreqDepth.connect(breakerBand.frequency);

      const tideAmpDepth = this.ctx.createGain();
      tideAmpDepth.gain.value = 0.18;
      tideLfo.connect(tideAmpDepth);
      tideAmpDepth.connect(breakerVca.gain);

      // Retreating white-foam & shingle hiss
      const foamWhiteSrc = this.ctx.createBufferSource();
      foamWhiteSrc.buffer = whiteBuf;
      foamWhiteSrc.loop = true;
      foamWhiteSrc.playbackRate.value = 0.92;

      const foamHighpass = this.ctx.createBiquadFilter();
      foamHighpass.type = 'highpass';
      foamHighpass.frequency.value = 1780;

      const foamVca = this.ctx.createGain();
      foamVca.gain.value = 0.075;

      const foamLfo = this.ctx.createOscillator();
      foamLfo.type = 'sine';
      foamLfo.frequency.value = 0.118;
      const foamLfoDepth = this.ctx.createGain();
      foamLfoDepth.gain.value = 0.055;
      foamLfo.connect(foamLfoDepth);
      foamLfoDepth.connect(foamVca.gain);

      oceanPinkSrc.connect(deepSwellLow);
      deepSwellLow.connect(deepSwellGain);
      deepSwellGain.connect(oceanBusGain);

      oceanPinkSrc.connect(breakerBand);
      breakerBand.connect(breakerVca);
      breakerVca.connect(oceanBusGain);

      foamWhiteSrc.connect(foamHighpass);
      foamHighpass.connect(foamVca);
      foamVca.connect(oceanBusGain);

      oceanPinkSrc.start(0);
      foamWhiteSrc.start(0);
      tideLfo.start(0);
      foamLfo.start(0);
      sources.push(oceanPinkSrc, foamWhiteSrc, tideLfo, foamLfo);

      // --- Layer B: Active Volcano Subterranean Magma Churning & Earth-Crust Rumble ---
      const volcanoBusGain = this.ctx.createGain();
      volcanoBusGain.gain.value = 0.0;
      volcanoBusGain.connect(this.musicGain);

      const magmaNoiseSrc = this.ctx.createBufferSource();
      magmaNoiseSrc.buffer = pinkBuf;
      magmaNoiseSrc.loop = true;
      magmaNoiseSrc.playbackRate.value = 0.46;

      const magmaSubLow = this.ctx.createBiquadFilter();
      magmaSubLow.type = 'lowpass';
      magmaSubLow.frequency.value = 76;
      magmaSubLow.Q.value = 2.85;

      const magmaSubGain = this.ctx.createGain();
      magmaSubGain.gain.value = 0.62;

      const magmaFumaroleBand = this.ctx.createBiquadFilter();
      magmaFumaroleBand.type = 'bandpass';
      magmaFumaroleBand.frequency.value = 215;
      magmaFumaroleBand.Q.value = 1.65;

      const magmaFumaroleGain = this.ctx.createGain();
      magmaFumaroleGain.gain.value = 0.22;

      const magmaConvectionLfo = this.ctx.createOscillator();
      magmaConvectionLfo.type = 'sine';
      magmaConvectionLfo.frequency.value = 0.084;
      const magmaLfoDepth = this.ctx.createGain();
      magmaLfoDepth.gain.value = 26;
      magmaConvectionLfo.connect(magmaLfoDepth);
      magmaLfoDepth.connect(magmaSubLow.frequency);

      // Sub-crustal tectonic pressure oscillators (36.7 Hz + 39.2 Hz slow beating rumble)
      const magmaOscA = this.ctx.createOscillator();
      magmaOscA.type = 'triangle';
      magmaOscA.frequency.value = 36.71;
      const magmaOscAGain = this.ctx.createGain();
      magmaOscAGain.gain.value = 0.16;

      const magmaOscB = this.ctx.createOscillator();
      magmaOscB.type = 'sine';
      magmaOscB.frequency.value = 39.2;
      const magmaOscBGain = this.ctx.createGain();
      magmaOscBGain.gain.value = 0.14;

      const magmaToneLow = this.ctx.createBiquadFilter();
      magmaToneLow.type = 'lowpass';
      magmaToneLow.frequency.value = 92;

      magmaNoiseSrc.connect(magmaSubLow);
      magmaSubLow.connect(magmaSubGain);
      magmaSubGain.connect(volcanoBusGain);

      magmaNoiseSrc.connect(magmaFumaroleBand);
      magmaFumaroleBand.connect(magmaFumaroleGain);
      magmaFumaroleGain.connect(volcanoBusGain);

      magmaOscA.connect(magmaOscAGain);
      magmaOscB.connect(magmaOscBGain);
      magmaOscAGain.connect(magmaToneLow);
      magmaOscBGain.connect(magmaToneLow);
      magmaToneLow.connect(volcanoBusGain);

      magmaNoiseSrc.start(0);
      magmaConvectionLfo.start(0);
      magmaOscA.start(0);
      magmaOscB.start(0);
      sources.push(magmaNoiseSrc, magmaConvectionLfo, magmaOscA, magmaOscB);

      // --- Layer C: Alpine Snowfield Biting Cold Katabatic Wind Howl ---
      const alpineBusGain = this.ctx.createGain();
      alpineBusGain.gain.value = 0.0;
      alpineBusGain.connect(this.exteriorAmbienceBus || this.musicGain);

      const galeWhiteSrc = this.ctx.createBufferSource();
      galeWhiteSrc.buffer = whiteBuf;
      galeWhiteSrc.loop = true;
      galeWhiteSrc.playbackRate.value = 0.76;

      const galePinkSrc = this.ctx.createBufferSource();
      galePinkSrc.buffer = pinkBuf;
      galePinkSrc.loop = true;
      galePinkSrc.playbackRate.value = 0.88;

      const whistleCavityA = this.ctx.createBiquadFilter();
      whistleCavityA.type = 'bandpass';
      whistleCavityA.frequency.value = 670;
      whistleCavityA.Q.value = 5.6;

      const whistleCavityB = this.ctx.createBiquadFilter();
      whistleCavityB.type = 'bandpass';
      whistleCavityB.frequency.value = 1320;
      whistleCavityB.Q.value = 7.1;

      const snowBuffetLow = this.ctx.createBiquadFilter();
      snowBuffetLow.type = 'lowpass';
      snowBuffetLow.frequency.value = 180;

      const whistleGainA = this.ctx.createGain();
      whistleGainA.gain.value = 0.28;
      const whistleGainB = this.ctx.createGain();
      whistleGainB.gain.value = 0.16;
      const snowBuffetGain = this.ctx.createGain();
      snowBuffetGain.gain.value = 0.26;

      const galeLfoA = this.ctx.createOscillator();
      galeLfoA.type = 'sine';
      galeLfoA.frequency.value = 0.089;
      const galeLfoDepthA = this.ctx.createGain();
      galeLfoDepthA.gain.value = 235;
      galeLfoA.connect(galeLfoDepthA);
      galeLfoDepthA.connect(whistleCavityA.frequency);

      const galeLfoB = this.ctx.createOscillator();
      galeLfoB.type = 'sine';
      galeLfoB.frequency.value = 0.143;
      const galeLfoDepthB = this.ctx.createGain();
      galeLfoDepthB.gain.value = 370;
      galeLfoB.connect(galeLfoDepthB);
      galeLfoDepthB.connect(whistleCavityB.frequency);

      galePinkSrc.connect(whistleCavityA);
      whistleCavityA.connect(whistleGainA);
      whistleGainA.connect(alpineBusGain);

      galeWhiteSrc.connect(whistleCavityB);
      whistleCavityB.connect(whistleGainB);
      whistleGainB.connect(alpineBusGain);

      galePinkSrc.connect(snowBuffetLow);
      snowBuffetLow.connect(snowBuffetGain);
      snowBuffetGain.connect(alpineBusGain);

      galeWhiteSrc.start(0);
      galePinkSrc.start(0);
      galeLfoA.start(0);
      galeLfoB.start(0);
      sources.push(galeWhiteSrc, galePinkSrc, galeLfoA, galeLfoB);

      // --- Layer D: Hostile Dark Faction Bowed Cello & Contrabass-Brass Drone ---
      const hostileDroneGain = this.ctx.createGain();
      hostileDroneGain.gain.value = 0.0;
      hostileDroneGain.connect(this._getBgmScoreDestination());

      if (this.reverbPreDelay) {
        const hostileRevSend = this.ctx.createGain();
        hostileRevSend.gain.value = 0.58;
        hostileDroneGain.connect(hostileRevSend);
        hostileRevSend.connect(this.reverbPreDelay);
      }

      const droneFilter = this.ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 235;
      droneFilter.Q.value = 2.35;
      droneFilter.connect(hostileDroneGain);

      const droneBreathLfo = this.ctx.createOscillator();
      droneBreathLfo.type = 'sine';
      droneBreathLfo.frequency.value = 0.064;
      const droneBreathDepth = this.ctx.createGain();
      droneBreathDepth.gain.value = 58;
      droneBreathLfo.connect(droneBreathDepth);
      droneBreathDepth.connect(droneFilter.frequency);

      const subRootOsc = this.ctx.createOscillator();
      subRootOsc.type = 'sine';
      subRootOsc.frequency.value = 36.71;
      const subRootGain = this.ctx.createGain();
      subRootGain.gain.value = 0.42;

      const celloOscLeft = this.ctx.createOscillator();
      celloOscLeft.type = 'sawtooth';
      celloOscLeft.frequency.value = 73.42;
      celloOscLeft.detune.value = -7;
      const celloGainLeft = this.ctx.createGain();
      celloGainLeft.gain.value = 0.28;

      const celloOscRight = this.ctx.createOscillator();
      celloOscRight.type = 'sawtooth';
      celloOscRight.frequency.value = 73.42;
      celloOscRight.detune.value = 8;
      const celloGainRight = this.ctx.createGain();
      celloGainRight.gain.value = 0.28;

      const brassTensionOsc = this.ctx.createOscillator();
      brassTensionOsc.type = 'sawtooth';
      brassTensionOsc.frequency.value = 77.78;
      brassTensionOsc.detune.value = -4;
      const brassTensionGain = this.ctx.createGain();
      brassTensionGain.gain.value = 0.19;

      const fifthHornOsc = this.ctx.createOscillator();
      fifthHornOsc.type = 'triangle';
      fifthHornOsc.frequency.value = 110.0;
      fifthHornOsc.detune.value = 5;
      const fifthHornGain = this.ctx.createGain();
      fifthHornGain.gain.value = 0.21;

      subRootOsc.connect(subRootGain);
      celloOscLeft.connect(celloGainLeft);
      celloOscRight.connect(celloGainRight);
      brassTensionOsc.connect(brassTensionGain);
      fifthHornOsc.connect(fifthHornGain);

      subRootGain.connect(droneFilter);
      celloGainLeft.connect(droneFilter);
      celloGainRight.connect(droneFilter);
      brassTensionGain.connect(droneFilter);
      fifthHornGain.connect(droneFilter);

      droneBreathLfo.start(0);
      subRootOsc.start(0);
      celloOscLeft.start(0);
      celloOscRight.start(0);
      brassTensionOsc.start(0);
      fifthHornOsc.start(0);
      sources.push(
        droneBreathLfo,
        subRootOsc,
        celloOscLeft,
        celloOscRight,
        brassTensionOsc,
        fifthHornOsc
      );

      // --- Layer E: V18 Volumetric Rain-on-Leaves Patter & Monsoon Downpour Filtered White-Noise Bus ---
      const rainWeatherBusGain = this.ctx.createGain();
      rainWeatherBusGain.gain.value = 0.0;
      rainWeatherBusGain.connect(this.exteriorAmbienceBus || this.musicGain);

      const rainWhiteSrc = this.ctx.createBufferSource();
      rainWhiteSrc.buffer = whiteBuf;
      rainWhiteSrc.loop = true;
      rainWhiteSrc.playbackRate.value = 0.96;

      const rainDownpourBand = this.ctx.createBiquadFilter();
      rainDownpourBand.type = 'bandpass';
      rainDownpourBand.frequency.value = 1150;
      rainDownpourBand.Q.value = 0.75;

      const rainLeafHighBand = this.ctx.createBiquadFilter();
      rainLeafHighBand.type = 'bandpass';
      rainLeafHighBand.frequency.value = 3450;
      rainLeafHighBand.Q.value = 1.65;

      const downpourSubGain = this.ctx.createGain();
      downpourSubGain.gain.value = 0.0;
      const leafDrizzleSubGain = this.ctx.createGain();
      leafDrizzleSubGain.gain.value = 0.0;

      rainWhiteSrc.connect(rainDownpourBand);
      rainDownpourBand.connect(downpourSubGain);
      downpourSubGain.connect(rainWeatherBusGain);

      rainWhiteSrc.connect(rainLeafHighBand);
      rainLeafHighBand.connect(leafDrizzleSubGain);
      leafDrizzleSubGain.connect(rainWeatherBusGain);
      rainWhiteSrc.start(0);
      sources.push(rainWhiteSrc);

      // --- Layer F: V18 Subterranean Labyrinth Underground River & Sunken Waterwheel Stream Bus ---
      const subterraneanStreamBusGain = this.ctx.createGain();
      subterraneanStreamBusGain.gain.value = 0.0;
      subterraneanStreamBusGain.connect(this.musicGain);
      if (this.reverbPreDelay) {
        const subRev = this.ctx.createGain();
        subRev.gain.value = 0.64;
        subterraneanStreamBusGain.connect(subRev);
        subRev.connect(this.reverbPreDelay);
      }

      const subRiverPinkSrc = this.ctx.createBufferSource();
      subRiverPinkSrc.buffer = pinkBuf;
      subRiverPinkSrc.loop = true;
      subRiverPinkSrc.playbackRate.value = 0.72;

      const subRiverBand = this.ctx.createBiquadFilter();
      subRiverBand.type = 'bandpass';
      subRiverBand.frequency.value = 430;
      subRiverBand.Q.value = 1.35;

      const wheelPaddleLfo = this.ctx.createOscillator();
      wheelPaddleLfo.type = 'sine';
      wheelPaddleLfo.frequency.value = 1.25;
      const wheelPaddleDepth = this.ctx.createGain();
      wheelPaddleDepth.gain.value = 130;
      wheelPaddleLfo.connect(wheelPaddleDepth);
      wheelPaddleDepth.connect(subRiverBand.frequency);

      subRiverPinkSrc.connect(subRiverBand);
      subRiverBand.connect(subterraneanStreamBusGain);
      subRiverPinkSrc.start(0);
      wheelPaddleLfo.start(0);
      sources.push(subRiverPinkSrc, wheelPaddleLfo);

      this._fantasyLayers = {
        oceanBusGain,
        volcanoBusGain,
        alpineBusGain,
        hostileDroneGain,
        droneFilter,
        subRootOsc,
        celloOscLeft,
        celloOscRight,
        brassTensionOsc,
        fifthHornOsc,
        rainWeatherBusGain,
        downpourSubGain,
        leafDrizzleSubGain,
        subterraneanStreamBusGain,
        sources,
      };
    } catch (_err) {
      this._fantasyLayers = null;
    }
  }

  _startFantasyAmbienceScheduler() {
    if (this._fantasyAmbientTimer || !this.ctx) return;
    const now = this.ctx.currentTime || 0;
    this._nextSeagullTime = now + 1.8;
    this._nextMagmaBubbleTime = now + 1.4;
    this._nextHostileAccentTime = now + 1.6;
    this._fantasyAmbientTimer = setInterval(() => this._tickFantasyAmbienceScheduler(), 350);
    if (this._fantasyAmbientTimer && typeof this._fantasyAmbientTimer.unref === 'function') {
      this._fantasyAmbientTimer.unref();
    }
  }

  _tickFantasyAmbienceScheduler() {
    if (!this._isSfxReady() || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Southern Coast Distant Seagull Cries
    if (this._terrainState.oceanWeight >= 0.22 && now >= this._nextSeagullTime) {
      this._nextSeagullTime = now + 5.8 + Math.random() * 5.2;
      this.playDistantSeagullCry({
        volume: 0.08 + 0.11 * this._terrainState.oceanWeight,
        calls: 2 + Math.floor(Math.random() * 2),
      });
    }

    // 2. Active Volcano Convective Magma Bubble & Steam Bursts
    if (this._terrainState.volcanoWeight >= 0.22 && now >= this._nextMagmaBubbleTime) {
      this._nextMagmaBubbleTime = now + 2.4 + Math.random() * 3.1;
      this.playMagmaBubbleBurst({
        volume: 0.11 + 0.14 * this._terrainState.volcanoWeight,
      });
    }

    // 3. Hostile Faction Distant Orcish War Drums & Sunken Undead Funeral Bells
    if (this._hostileState.weight >= 0.16 && now >= this._nextHostileAccentTime) {
      const profile = resolveHostileAudioProfile(this._hostileState.factionId);
      const jitter = 0.82 + Math.random() * 0.44;
      this._nextHostileAccentTime = now + profile.cadenceIntervalSec * jitter;
      const w = this._hostileState.weight;

      if (profile.percussionMode === 'undead_funeral_bell') {
        this.playSunkenFuneralBellToll({
          fundamentalHz: profile.bellFundamentalHz,
          volume: 0.09 + 0.14 * w,
        });
      } else if (profile.percussionMode === 'orc_war_drum') {
        this.playHostileWarDrumPulse({
          pitchHz: profile.drumPitchHz,
          volume: 0.14 + 0.18 * w,
          doubleStrike: true,
        });
      } else {
        // Mixed dark faction domains: alternate deep ritual siege war-drums with sunken funeral bell tolls
        if (Math.random() < 0.56) {
          this.playHostileWarDrumPulse({
            pitchHz: profile.drumPitchHz,
            volume: 0.12 + 0.16 * w,
            doubleStrike: profile.factionId !== 'frostbone_giant_clan',
          });
        } else {
          this.playSunkenFuneralBellToll({
            fundamentalHz: profile.bellFundamentalHz,
            volume: 0.08 + 0.13 * w,
          });
        }
      }
    }

    // 4. V18 12-State Volumetric Weather & Subterranean F1~F6 Acoustic Accents
    const ws = this._weatherAcousticState;
    if (ws) {
      const wp = resolveV18WeatherAcousticProfile(ws.weatherId);
      const inten = clamp01(ws.intensity);
      if (ws.dungeonStratumFloor >= 1) {
        const sp = SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES[ws.dungeonStratumFloor];
        if (sp && now >= this._nextCavernDripTime) {
          this._nextCavernDripTime = now + (1.8 / Math.max(0.25, sp.cavernDripRateWeight)) + Math.random() * 1.4;
          this.playSubterraneanCavernWaterdrop({ floor: ws.dungeonStratumFloor });
        }
        if (sp && sp.waterwheelStreamWeight >= 0.3 && now >= this._nextWaterwheelSplashTime) {
          this._nextWaterwheelSplashTime = now + 2.2 + Math.random() * 1.8;
          this.playSubterraneanWaterwheelSplash({ volume: 0.12 * sp.waterwheelStreamWeight });
        }
      } else {
        if (wp.thunderRollProbability > 0.1 && inten >= 0.25 && now >= this._nextWeatherThunderTime) {
          this._nextWeatherThunderTime = now + 5.5 + Math.random() * 6.5;
          if (Math.random() <= wp.thunderRollProbability) {
            this.playDistantRollingThunder({ intensity: inten });
          }
        }
        if (wp.auroraCrystalChimeWeight > 0.15 && now >= this._nextAuroraChimeTime) {
          this._nextAuroraChimeTime = now + 2.6 + Math.random() * 2.4;
          this.playManaAuroraCrystalChimes({ volume: 0.09 * wp.auroraCrystalChimeWeight });
        }
      }
    }

    // 5. V19 Diurnal Wildlife, Ship-Deck, Human Hearth & Indoor Cozy Room Stochastic Accents
    this._tickV19NatureAndIndoorAccents(now);
  }

  // =========================================================================
  // 2. Public Terrain Soundscape & Hostile Dark Tension Controls
  // =========================================================================

  /**
   * Configures procedural terrain environmental soundscapes:
   * - Southern coast tidal surf waves & distant seagull cries (oceanWeight)
   * - Active volcano subterranean magma churning & convective bubble bursts (volcanoWeight)
   * - Alpine snowfield biting katabatic wind howl (alpineWeight)
   */
  setTerrainSoundscape(config = {}) {
    if (typeof config === 'string') {
      config = { landformType: config };
    }
    const landformType =
      typeof config.landformType === 'string' && config.landformType.trim()
        ? config.landformType.trim()
        : this._terrainState.landformType;
    const preset = classifyTerrainSoundscapePreset(landformType);

    this._terrainState.landformType = landformType;
    this._terrainState.presetId = preset.id;
    this._terrainState.oceanWeight =
      typeof config.oceanWeight === 'number' ? clamp01(config.oceanWeight) : preset.oceanWeight;
    this._terrainState.volcanoWeight =
      typeof config.volcanoWeight === 'number'
        ? clamp01(config.volcanoWeight)
        : preset.volcanoWeight;
    this._terrainState.alpineWeight =
      typeof config.alpineWeight === 'number' ? clamp01(config.alpineWeight) : preset.alpineWeight;

    const hint = {};
    if (config.themeId || config.neutralFactionId || config.settlementId || config.polityId) {
      Object.assign(hint, config);
    } else if (this._terrainState.oceanWeight > 0.45) {
      hint.themeId = 'maritime_harbor_port';
    } else if (this._terrainState.volcanoWeight > 0.48) {
      hint.themeId = 'cinder_abyss_cult';
    } else if (this._terrainState.alpineWeight > 0.55 && this._hostileState.weight > 0.25) {
      hint.themeId = 'frostbone_troll_glacier';
    }
    if (config.surfaceMaterial || config.roadTier || config.surface) {
      hint.surfaceMaterial = config.surfaceMaterial || config.roadTier || config.surface;
    } else if (this._terrainState.alpineWeight > 0.52) {
      hint.surfaceMaterial = 'snowpack';
    }
    this.updateRegionalCulturalContext(hint);

    this._applyTerrainLayerGains(Boolean(config.immediate));
    return this.getTerrainSoundscapeState();
  }

  setLandformSoundscape(config = {}) {
    return this.setTerrainSoundscape(config);
  }

  updateTerrainSoundscape(_dt = 1 / 60, config = null) {
    if (config) {
      return this.setTerrainSoundscape(config);
    }
    this._applyTerrainLayerGains(false);
    return this.getTerrainSoundscapeState();
  }

  getTerrainSoundscapeState() {
    return {
      landformType: this._terrainState.landformType,
      presetId: this._terrainState.presetId,
      oceanWeight: Number(this._terrainState.oceanWeight.toFixed(4)),
      volcanoWeight: Number(this._terrainState.volcanoWeight.toFixed(4)),
      alpineWeight: Number(this._terrainState.alpineWeight.toFixed(4)),
    };
  }

  _applyTerrainLayerGains(immediate = false) {
    if (!this._fantasyLayers || !this.ctx || this.ctx.state === 'closed') return;
    try {
      const now = this.ctx.currentTime;
      const tau = immediate ? 0.02 : 0.45;
      const oceanTarget = this._terrainState.oceanWeight * 0.28;
      const volcanoTarget = this._terrainState.volcanoWeight * 0.30;
      const alpineTarget = this._terrainState.alpineWeight * 0.24;

      if (immediate) {
        this._fantasyLayers.oceanBusGain.gain.setValueAtTime(oceanTarget, now);
        this._fantasyLayers.volcanoBusGain.gain.setValueAtTime(volcanoTarget, now);
        this._fantasyLayers.alpineBusGain.gain.setValueAtTime(alpineTarget, now);
      } else {
        this._fantasyLayers.oceanBusGain.gain.setTargetAtTime(oceanTarget, now, tau);
        this._fantasyLayers.volcanoBusGain.gain.setTargetAtTime(volcanoTarget, now, tau);
        this._fantasyLayers.alpineBusGain.gain.setTargetAtTime(alpineTarget, now, tau);
      }
    } catch (_err) {
      // Ignore Web Audio parameter scheduling edge cases in suspended contexts
    }
  }

  /**
   * Smoothly fades in the oppressive dark cello / contrabass-brass Drone and schedules
   * distant heavy orcish war-drums or sunken undead funeral bell overtones upon entering
   * any of the 5 Hostile Dark Faction Domains.
   */
  setHostileAudioTension(weight = 0, factionId = 'cinder_crown_cult', options = {}) {
    if (weight && typeof weight === 'object') {
      options = weight;
      factionId = weight.factionId || weight.profileId || 'cinder_crown_cult';
      weight = weight.weight ?? weight.hostileWeight ?? 0;
    }

    const w = clamp01(weight);
    const profile = resolveHostileAudioProfile(factionId);

    this._hostileState.weight = w;
    this._hostileState.factionId = profile.factionId;
    this._hostileState.profileId = String(factionId || profile.factionId);

    this.updateRegionalCulturalContext({
      hostileWeight: this._hostileState.weight,
      hostileFactionId: this._hostileState.factionId
    });
    this._applyHostileDroneState(Boolean(options.immediate));
    return this.getHostileAudioTension();
  }

  getHostileAudioTension() {
    return {
      weight: Number(this._hostileState.weight.toFixed(4)),
      factionId: this._hostileState.factionId,
      profileId: this._hostileState.profileId,
      percussionMode: resolveHostileAudioProfile(this._hostileState.factionId).percussionMode,
    };
  }

  _applyHostileDroneState(immediate = false) {
    if (!this._fantasyLayers || !this.ctx || this.ctx.state === 'closed') return;
    try {
      const now = this.ctx.currentTime;
      const tau = immediate ? 0.02 : 0.38;
      const profile = resolveHostileAudioProfile(this._hostileState.factionId);
      const droneTargetGain = this._hostileState.weight * 0.26;

      const L = this._fantasyLayers;
      if (immediate) {
        L.hostileDroneGain.gain.setValueAtTime(droneTargetGain, now);
        L.droneFilter.frequency.setValueAtTime(profile.filterCutoffHz, now);
        L.subRootOsc.frequency.setValueAtTime(profile.rootHz, now);
        L.celloOscLeft.frequency.setValueAtTime(profile.celloHz, now);
        L.celloOscRight.frequency.setValueAtTime(profile.celloHz, now);
        L.brassTensionOsc.frequency.setValueAtTime(profile.tensionHz, now);
        L.fifthHornOsc.frequency.setValueAtTime(profile.fifthHz, now);
      } else {
        L.hostileDroneGain.gain.setTargetAtTime(droneTargetGain, now, tau);
        L.droneFilter.frequency.setTargetAtTime(profile.filterCutoffHz, now, 0.42);
        L.subRootOsc.frequency.setTargetAtTime(profile.rootHz, now, 0.35);
        L.celloOscLeft.frequency.setTargetAtTime(profile.celloHz, now, 0.35);
        L.celloOscRight.frequency.setTargetAtTime(profile.celloHz, now, 0.35);
        L.brassTensionOsc.frequency.setTargetAtTime(profile.tensionHz, now, 0.35);
        L.fifthHornOsc.frequency.setTargetAtTime(profile.fifthHz, now, 0.35);
      }
    } catch (_err) {
      // Ignore scheduling errors on closed or mock contexts
    }
  }

  // =========================================================================
  // 3. Synthesized Landform & Hostile Acoustic Accents (Seagulls, Magma, War Drums, Funeral Bells)
  // =========================================================================

  /**
   * Synthesizes distant coastal seagull cries via dual nasal formant bandpass resonators
   * and arched syrinx pitch-glide + vibrato.
   */
  playDistantSeagullCry(options = {}) {
    this._syntheticEventCounters.seagullCries += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.seagullCries };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const baseVol = clampRange(options.volume, 0.01, 0.45, 0.13);
      const callCount = Math.round(clampRange(options.calls, 1, 4, 2));
      const now = this.ctx.currentTime + Math.max(0, Number(options.delay) || 0);

      for (let i = 0; i < callCount; i++) {
        const t0 = now + i * (0.44 + Math.random() * 0.14);
        const dur = 0.36 + Math.random() * 0.10;
        const peakHz = 1580 + Math.random() * 240 - i * 65;
        const startHz = peakHz * 0.72;
        const endHz = peakHz * 0.54;

        const oscSaw = this.ctx.createOscillator();
        oscSaw.type = 'sawtooth';
        oscSaw.frequency.setValueAtTime(startHz, t0);
        oscSaw.frequency.exponentialRampToValueAtTime(peakHz, t0 + 0.068);
        oscSaw.frequency.exponentialRampToValueAtTime(endHz, t0 + dur);

        const vibrato = this.ctx.createOscillator();
        vibrato.type = 'sine';
        vibrato.frequency.value = 7.4;
        const vibGain = this.ctx.createGain();
        vibGain.gain.value = 22.0;
        vibrato.connect(vibGain);
        vibGain.connect(oscSaw.frequency);

        const formantA = this.ctx.createBiquadFilter();
        formantA.type = 'bandpass';
        formantA.frequency.value = 1720;
        formantA.Q.value = 4.2;

        const formantB = this.ctx.createBiquadFilter();
        formantB.type = 'bandpass';
        formantB.frequency.value = 2880;
        formantB.Q.value = 4.8;

        const env = this.ctx.createGain();
        const callVol = baseVol * (1.0 - i * 0.16);
        env.gain.setValueAtTime(0.0008, t0);
        env.gain.linearRampToValueAtTime(callVol, t0 + 0.048);
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

        oscSaw.connect(formantA);
        oscSaw.connect(formantB);
        formantA.connect(env);
        formantB.connect(env);
        env.connect(outBus);

        if (this.reverbPreDelay) {
          const revSend = this.ctx.createGain();
          revSend.gain.value = 0.56;
          env.connect(revSend);
          revSend.connect(this.reverbPreDelay);
        }

        oscSaw.start(t0);
        vibrato.start(t0);
        oscSaw.stop(t0 + dur + 0.03);
        vibrato.stop(t0 + dur + 0.03);
      }

      return { played: true, count: this._syntheticEventCounters.seagullCries };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.seagullCries };
    }
  }

  /**
   * Synthesizes subterranean volcanic magma bubble rupture and sulfur-fumarole steam hiss.
   */
  playMagmaBubbleBurst(options = {}) {
    this._syntheticEventCounters.magmaBursts += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.magmaBursts };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const vol = clampRange(options.volume, 0.01, 0.5, 0.16);
      const t0 = this.ctx.currentTime + Math.max(0, Number(options.delay) || 0);

      // Viscous lava bubble resonant pitch drop
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(168, t0);
      osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.24);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, t0);
      lp.frequency.exponentialRampToValueAtTime(75, t0 + 0.26);
      lp.Q.value = 3.1;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.28);

      osc.connect(lp);
      lp.connect(g);
      g.connect(outBus);

      osc.start(t0);
      osc.stop(t0 + 0.30);

      // Scorched slag steam hiss tail
      this._shapedNoise({
        white: false,
        filterType: 'bandpass',
        fStart: 580,
        fEnd: 240,
        q: 1.5,
        dur: 0.34,
        attack: 0.03,
        vol: vol * 0.42,
        delay: 0.04,
        sendReverb: true,
      });

      return { played: true, count: this._syntheticEventCounters.magmaBursts };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.magmaBursts };
    }
  }

  /**
   * Synthesizes distant heavy orcish / siege war-drum strikes with sub-chest membrane decay.
   */
  playHostileWarDrumPulse(options = {}) {
    this._syntheticEventCounters.hostileWarDrums += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.hostileWarDrums };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const basePitch = clampRange(options.pitchHz, 38, 130, 70);
      const vol = clampRange(options.volume, 0.02, 0.65, 0.22);
      const doubleStrike = options.doubleStrike !== false;
      const baseDelay = Math.max(0, Number(options.delay) || 0);

      const hits = doubleStrike
        ? [
            { offset: 0.0, vel: 0.64, pitchMul: 1.05, dur: 0.38 },
            { offset: 0.31, vel: 1.0, pitchMul: 0.96, dur: 0.56 },
          ]
        : [{ offset: 0.0, vel: 1.0, pitchMul: 1.0, dur: 0.55 }];

      for (const hit of hits) {
        const t0 = this.ctx.currentTime + baseDelay + hit.offset;
        const dur = hit.dur;
        const strikeVol = vol * hit.vel;

        const membrane = this.ctx.createOscillator();
        membrane.type = 'sine';
        membrane.frequency.setValueAtTime(basePitch * 1.48 * hit.pitchMul, t0);
        membrane.frequency.exponentialRampToValueAtTime(basePitch * 0.54 * hit.pitchMul, t0 + dur);

        const shellOsc = this.ctx.createOscillator();
        shellOsc.type = 'triangle';
        shellOsc.frequency.setValueAtTime(basePitch * 2.15 * hit.pitchMul, t0);
        shellOsc.frequency.exponentialRampToValueAtTime(basePitch * 0.72 * hit.pitchMul, t0 + dur * 0.65);

        const bodyLow = this.ctx.createBiquadFilter();
        bodyLow.type = 'lowpass';
        bodyLow.frequency.setValueAtTime(280, t0);
        bodyLow.frequency.exponentialRampToValueAtTime(92, t0 + dur);
        bodyLow.Q.value = 1.65;

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.001, t0);
        env.gain.linearRampToValueAtTime(strikeVol, t0 + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

        const shellGain = this.ctx.createGain();
        shellGain.gain.value = 0.42;

        membrane.connect(bodyLow);
        shellOsc.connect(shellGain);
        shellGain.connect(bodyLow);
        bodyLow.connect(env);
        env.connect(outBus);

        if (this.reverbPreDelay) {
          const revSend = this.ctx.createGain();
          revSend.gain.value = 0.62;
          env.connect(revSend);
          revSend.connect(this.reverbPreDelay);
        }

        membrane.start(t0);
        shellOsc.start(t0);
        membrane.stop(t0 + dur + 0.04);
        shellOsc.stop(t0 + dur + 0.04);

        // Rawhide mallet strike transient
        this._shapedNoise({
          white: false,
          filterType: 'bandpass',
          fStart: 340,
          fEnd: 150,
          q: 1.7,
          dur: 0.085,
          attack: 0.004,
          vol: strikeVol * 0.35,
          delay: baseDelay + hit.offset,
          sendReverb: true,
        });
      }

      return { played: true, count: this._syntheticEventCounters.hostileWarDrums };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.hostileWarDrums };
    }
  }

  /**
   * Synthesizes sunken undead funeral bell overtones using 6 inharmonic minor-third bronze partials.
   */
  playSunkenFuneralBellToll(options = {}) {
    this._syntheticEventCounters.funeralBells += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.funeralBells };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const f0 = clampRange(options.fundamentalHz, 65, 260, 103.83);
      const vol = clampRange(options.volume, 0.01, 0.5, 0.15);
      const t0 = this.ctx.currentTime + Math.max(0, Number(options.delay) || 0);

      // Authentic minor-third corroded bronze funeral bell partial ratios
      const partials = [
        { ratio: 0.5, amp: 0.52, decay: 4.6, detuneHz: 0.0, type: 'sine' },
        { ratio: 1.0, amp: 1.0, decay: 4.1, detuneHz: 0.0, type: 'sine' },
        { ratio: 1.0, amp: 0.44, decay: 3.9, detuneHz: 1.35, type: 'sine' },
        { ratio: 1.189, amp: 0.62, decay: 3.2, detuneHz: -0.8, type: 'triangle' },
        { ratio: 1.498, amp: 0.46, decay: 2.5, detuneHz: 0.6, type: 'sine' },
        { ratio: 2.0, amp: 0.34, decay: 1.9, detuneHz: -1.1, type: 'sine' },
        { ratio: 2.639, amp: 0.21, decay: 1.35, detuneHz: 1.7, type: 'sine' },
      ];

      const masterBellBus = this.ctx.createGain();
      masterBellBus.gain.value = vol * 0.55;

      const darkDamp = this.ctx.createBiquadFilter();
      darkDamp.type = 'lowpass';
      darkDamp.frequency.setValueAtTime(1450, t0);
      darkDamp.frequency.exponentialRampToValueAtTime(420, t0 + 4.2);

      masterBellBus.connect(darkDamp);
      darkDamp.connect(outBus);

      if (this.reverbPreDelay) {
        const revSend = this.ctx.createGain();
        revSend.gain.value = 0.68;
        darkDamp.connect(revSend);
        revSend.connect(this.reverbPreDelay);
      }

      for (const p of partials) {
        const osc = this.ctx.createOscillator();
        osc.type = p.type;
        osc.frequency.setValueAtTime(f0 * p.ratio + p.detuneHz, t0);

        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.0008, t0);
        pg.gain.linearRampToValueAtTime(p.amp, t0 + 0.016);
        pg.gain.exponentialRampToValueAtTime(0.0007, t0 + p.decay);

        osc.connect(pg);
        pg.connect(masterBellBus);

        osc.start(t0);
        osc.stop(t0 + p.decay + 0.05);
      }

      // Heavy iron clapper thud
      this._lowImpactPunch(145, 58, 0.14, vol * 0.45, Math.max(0, Number(options.delay) || 0));

      return { played: true, count: this._syntheticEventCounters.funeralBells };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.funeralBells };
    }
  }

  // =========================================================================
  // 4. Traffic Mounts & Gray-Eared Pack Donkey Physical Foley
  // =========================================================================

  /**
   * Synthesizes crisp highway horse hoofbeat gallop / trot cadence:
   * hollow keratin hoof-cup resonance + shod-iron cobble ring + packed roadbed earth thud.
   */
  playHoofbeatCadence(options = {}) {
    this._syntheticEventCounters.hoofbeatCadences += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.hoofbeatCadences };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const gait = String(options.gait || 'gallop').toLowerCase().trim();
      const surfaceProfile = resolveSurfaceFoleyProfile(
        options.surfaceMaterial || options.surface || this.currentSurfaceMaterial || 'cobble'
      );
      const surface = surfaceProfile.id;
      const speed = clampRange(options.speed, 0.5, 2.2, 1.0);
      const vol = clampRange(options.volume, 0.02, 0.8, 0.24);
      const baseDelay = Math.max(0, Number(options.delay) || 0);

      const isStoneRoad = surfaceProfile.id === 'flagstone_polychrome';
      const surfMul = Number(surfaceProfile.hoofClopMul || 1.0);

      let patternSec;
      if (gait === 'trot') {
        patternSec = [0.0, 0.19];
      } else if (gait === 'walk') {
        patternSec = [0.0, 0.26];
      } else if (gait === 'canter') {
        patternSec = [0.0, 0.095, 0.205];
      } else {
        // Crisp 4-beat highway gallop cadence
        patternSec = [0.0, 0.072, 0.158, 0.244];
      }

      const cupPitches = [1320, 1490, 1240, 1410];

      for (let i = 0; i < patternSec.length; i++) {
        const strikeDelay = baseDelay + patternSec[i] / speed;
        const t0 = this.ctx.currentTime + strikeDelay;
        const accent = i === patternSec.length - 1 ? 1.08 : 0.84 + (i % 2) * 0.12;
        const hitVol = vol * accent;
        const cupHz = cupPitches[(this._hoofStepPhase + i) % cupPitches.length];

        // 1. Hollow hoof-cup resonant transient ("clip / clop")
        const cupOsc = this.ctx.createOscillator();
        cupOsc.type = 'triangle';
        cupOsc.frequency.setValueAtTime(cupHz * surfMul * (isStoneRoad ? 1.06 : 0.86), t0);
        cupOsc.frequency.exponentialRampToValueAtTime(cupHz * 0.52, t0 + 0.036);

        const cupBand = this.ctx.createBiquadFilter();
        cupBand.type = 'bandpass';
        cupBand.frequency.value = cupHz;
        cupBand.Q.value = isStoneRoad ? 4.4 : 2.6;

        const cupGain = this.ctx.createGain();
        cupGain.gain.setValueAtTime(0.001, t0);
        cupGain.gain.linearRampToValueAtTime(hitVol * (isStoneRoad ? 0.95 : 0.58), t0 + 0.003);
        cupGain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.042);

        cupOsc.connect(cupBand);
        cupBand.connect(cupGain);
        cupGain.connect(outBus);

        cupOsc.start(t0);
        cupOsc.stop(t0 + 0.048);

        // Crisp broadband hoof-sole impact snap
        this._shapedNoise({
          white: true,
          filterType: 'bandpass',
          fStart: isStoneRoad ? cupHz * 1.15 : 680,
          fEnd: isStoneRoad ? cupHz * 0.82 : 340,
          q: isStoneRoad ? 3.6 : 1.8,
          dur: isStoneRoad ? 0.034 : 0.052,
          attack: 0.002,
          vol: hitVol * 0.56,
          delay: strikeDelay,
          sendReverb: isStoneRoad,
        });

        // 2. Shod-iron horseshoe micro-clink on stone/cobble highways
        if (isStoneRoad) {
          this._tone(
            3180 + (i % 2) * 260,
            2420,
            0.024,
            'sine',
            hitVol * 0.22,
            strikeDelay + 0.002,
            false
          );
        }

        // 3. Packed-earth roadbed weight thud
        this._lowImpactPunch(148, 54, 0.056, hitVol * 0.52, strikeDelay);
      }

      this._hoofStepPhase = (this._hoofStepPhase + patternSec.length) % 4;
      return { played: true, gait, surface, count: this._syntheticEventCounters.hoofbeatCadences };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.hoofbeatCadences };
    }
  }

  /**
   * Synthesizes the crisp, melodic spun-brass neck-bell jingle of accompanying gray-eared pack donkeys
   * with multi-bounce bronze clapper strikes and subtle saddle-leather rustle.
   */
  playPackDonkeyBellJingle(options = {}) {
    this._syntheticEventCounters.donkeyBellJingles += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.donkeyBellJingles };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const vol = clampRange(options.volume, 0.01, 0.65, 0.19);
      const bounces = Math.round(clampRange(options.bounces, 1, 4, 3));
      const basePitchMul = clampRange(options.pitchScale, 0.8, 1.35, 1.0);
      const baseDelay = Math.max(0, Number(options.delay) || 0);

      const bounceOffsets = [0.0, 0.094, 0.198, 0.315];
      const bounceAmps = [1.0, 0.68, 0.86, 0.52];

      // Spun-brass small collar bell inharmonic partials
      const brassPartials = [
        { hz: 1540, amp: 1.0, decay: 0.44, type: 'sine' },
        { hz: 1544.8, amp: 0.46, decay: 0.42, type: 'sine' }, // warm shimmer beat
        { hz: 2325, amp: 0.58, decay: 0.32, type: 'sine' },
        { hz: 3310, amp: 0.42, decay: 0.24, type: 'triangle' },
        { hz: 4360, amp: 0.28, decay: 0.17, type: 'sine' },
        { hz: 5620, amp: 0.16, decay: 0.12, type: 'sine' },
      ];

      for (let b = 0; b < bounces; b++) {
        const dSec = baseDelay + bounceOffsets[b];
        const t0 = this.ctx.currentTime + dSec;
        const strikeGain = vol * bounceAmps[b];
        const microPitch = basePitchMul * (1.0 + (b % 2 === 0 ? 0.0 : 0.018));

        const bellNode = this.ctx.createGain();
        bellNode.gain.value = strikeGain * 0.45;
        bellNode.connect(outBus);

        if (this.reverbPreDelay) {
          const revSend = this.ctx.createGain();
          revSend.gain.value = 0.28;
          bellNode.connect(revSend);
          revSend.connect(this.reverbPreDelay);
        }

        for (const p of brassPartials) {
          const osc = this.ctx.createOscillator();
          osc.type = p.type;
          osc.frequency.setValueAtTime(p.hz * microPitch, t0);

          const pg = this.ctx.createGain();
          pg.gain.setValueAtTime(0.0008, t0);
          pg.gain.linearRampToValueAtTime(p.amp, t0 + 0.0025);
          pg.gain.exponentialRampToValueAtTime(0.0007, t0 + p.decay);

          osc.connect(pg);
          pg.connect(bellNode);

          osc.start(t0);
          osc.stop(t0 + p.decay + 0.02);
        }

        // Crisp internal brass clapper transient ping
        this._shapedNoise({
          white: true,
          filterType: 'highpass',
          fStart: 3800,
          fEnd: 4200,
          q: 1.4,
          dur: 0.016,
          attack: 0.001,
          vol: strikeGain * 0.24,
          delay: dSec,
          sendReverb: false,
        });
      }

      // Subtle pack-saddle leather harness creak/rustle
      this._shapedNoise({
        white: false,
        filterType: 'bandpass',
        fStart: 780,
        fEnd: 520,
        q: 2.2,
        dur: 0.075,
        attack: 0.012,
        vol: vol * 0.16,
        delay: baseDelay + 0.02,
        sendReverb: false,
      });

      return { played: true, count: this._syntheticEventCounters.donkeyBellJingles };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.donkeyBellJingles };
    }
  }

  /**
   * Synthesizes a Royal Griffon powerful feathered wingbeat downstroke & high-altitude wind-shear whoosh.
   */
  playGriffonWingFlap(options = {}) {
    this._syntheticEventCounters.griffonWingFlaps += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.griffonWingFlaps };
    }

    try {
      const outBus = this.sfxGain || this.masterGain;
      const intensity = clampRange(options.intensity, 0.4, 1.8, 1.0);
      const vol = clampRange(options.volume, 0.02, 0.85, 0.28) * intensity;
      const baseDelay = Math.max(0, Number(options.delay) || 0);
      const t0 = this.ctx.currentTime + baseDelay;

      // 1. Heavy chest & pinion air-displacement downstroke sub-thump
      this._lowImpactPunch(86, 29, 0.26, Math.min(0.65, vol * 0.85), baseDelay + 0.02);

      // 2. Broad feathered wing-canopy air-shear arc (155 Hz -> 710 Hz -> 175 Hz)
      this._shapedNoise({
        white: false,
        filterType: 'bandpass',
        fStart: 155,
        fMiddle: 710 * Math.min(1.3, 0.85 + 0.2 * intensity),
        fEnd: 175,
        q: 1.08,
        dur: 0.44,
        attack: 0.085,
        vol: Math.min(0.65, vol * 0.92),
        delay: baseDelay,
        sendReverb: true,
      });

      // 3. Primary flight-feather tip vortex whistle & quill flutter AM modulation
      const whiteBuf = this._getWhiteNoiseBuffer();
      if (whiteBuf) {
        const featherSrc = this.ctx.createBufferSource();
        featherSrc.buffer = whiteBuf;
        featherSrc.loop = true;

        const tipBand = this.ctx.createBiquadFilter();
        tipBand.type = 'bandpass';
        tipBand.Q.value = 2.4;
        tipBand.frequency.setValueAtTime(1450, t0);
        tipBand.frequency.exponentialRampToValueAtTime(2780, t0 + 0.14);
        tipBand.frequency.exponentialRampToValueAtTime(960, t0 + 0.38);

        const flutterMod = this.ctx.createGain();
        flutterMod.gain.value = 0.65;

        const flutterLfo = this.ctx.createOscillator();
        flutterLfo.type = 'sine';
        flutterLfo.frequency.value = 27.0;
        const flutterDepth = this.ctx.createGain();
        flutterDepth.gain.value = 0.35;
        flutterLfo.connect(flutterDepth);
        flutterDepth.connect(flutterMod.gain);

        const featherEnv = this.ctx.createGain();
        featherEnv.gain.setValueAtTime(0.0008, t0);
        featherEnv.gain.linearRampToValueAtTime(Math.min(0.45, vol * 0.36), t0 + 0.09);
        featherEnv.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.39);

        featherSrc.connect(tipBand);
        tipBand.connect(flutterMod);
        flutterMod.connect(featherEnv);
        featherEnv.connect(outBus);

        const maxOff = Math.max(0.05, whiteBuf.duration - 0.1);
        featherSrc.start(t0, Math.random() * maxOff);
        flutterLfo.start(t0);
        featherSrc.stop(t0 + 0.41);
        flutterLfo.stop(t0 + 0.41);
      }

      // 4. Optional royal aquiline resonant cry overtone on takeoff / dive
      if (options.withCry) {
        this._tone(2180, 1460, 0.32, 'sawtooth', Math.min(0.25, vol * 0.28), baseDelay + 0.06, true);
      }

      return { played: true, count: this._syntheticEventCounters.griffonWingFlaps };
    } catch (_err) {
      return { played: false, count: this._syntheticEventCounters.griffonWingFlaps };
    }
  }

  playBactrianCamelBellJingle(options = {}) {
    this._syntheticEventCounters.camelBellJingles =
      (this._syntheticEventCounters.camelBellJingles || 0) + 1;
    const res = this.playCamelStepAndBellFoley({ ...options, ignoreCooldown: true });
    return {
      played: Boolean(res?.synthesized),
      surfaceId: res?.surfaceId || this.currentSurfaceMaterial,
      count: this._syntheticEventCounters.camelBellJingles
    };
  }

  // =========================================================================
  // 5. V18 12-State Volumetric Weather & F1~F6 Subterranean Spatial Acoustics
  // =========================================================================

  playRainOnLeavesPatter(options = {}) {
    this._syntheticEventCounters.rainLeafDroplets += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.rainLeafDroplets };
    }
    const vol = clampRange(options.volume, 0.01, 0.45, 0.11);
    const drops = [0.0, 0.045, 0.105, 0.175];
    for (let i = 0; i < drops.length; i++) {
      this._shapedNoise({
        white: true,
        filterType: 'bandpass',
        fStart: 2750 + i * 380,
        fEnd: 1950 + i * 220,
        q: 3.8,
        dur: 0.028,
        attack: 0.002,
        vol: vol * (0.95 - i * 0.14),
        delay: drops[i],
        sendReverb: false
      });
    }
    return { played: true, count: this._syntheticEventCounters.rainLeafDroplets };
  }

  playDistantRollingThunder(options = {}) {
    this._syntheticEventCounters.distantThunderRolls += 1;
    this._v18FoleyCounters.thunderRumbles += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.distantThunderRolls };
    }
    const inten = clampRange(options.intensity, 0.2, 1.5, 0.85);
    const vol = clampRange(options.volume, 0.04, 0.55, 0.24 * inten);
    // Multi-wave low-frequency atmospheric thunder rumble + sub-bass pressure roll
    this._shapedNoise({
      white: false,
      filterType: 'lowpass',
      fStart: 135,
      fMiddle: 78,
      fEnd: 42,
      q: 2.1,
      dur: 1.85,
      attack: 0.16,
      vol,
      delay: 0.0,
      sendReverb: true
    });
    this._lowImpactPunch(68, 28, 0.92, vol * 0.78, 0.08);
    this._lowImpactPunch(54, 24, 1.05, vol * 0.56, 0.54);
    return { played: true, count: this._syntheticEventCounters.distantThunderRolls };
  }

  playManaAuroraCrystalChimes(options = {}) {
    this._syntheticEventCounters.manaAuroraChimes += 1;
    this._v18FoleyCounters.auroraCrystalChimes += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.manaAuroraChimes };
    }
    const vol = clampRange(options.volume, 0.02, 0.35, 0.095);
    const crystalPitches = [1046.5, 1318.51, 1479.98, 1760.0, 1975.53];
    for (let i = 0; i < 4; i++) {
      const f = crystalPitches[(i + Math.floor(Math.random() * 2)) % crystalPitches.length];
      this._tone(f, f * 1.003, 1.15, 'sine', vol * (1 - i * 0.16), i * 0.095, true);
    }
    return { played: true, count: this._syntheticEventCounters.manaAuroraChimes };
  }

  playSubterraneanCavernWaterdrop(options = {}) {
    this._syntheticEventCounters.cavernWaterDrips += 1;
    this._v18FoleyCounters.cavernDripEchoes += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.cavernWaterDrips };
    }
    const floor = clampRange(options.floor, 1, 6, 1);
    const baseHz = 1120 - floor * 65;
    const now = this.ctx.currentTime;
    this._playCavernWaterdropHarmonic(now, baseHz, 0.075, this.sfxGain || this.masterGain);
    this._playCavernWaterdropHarmonic(now + 0.14, baseHz * 0.98, 0.036, this.sfxGain || this.masterGain);
    return { played: true, floor, count: this._syntheticEventCounters.cavernWaterDrips };
  }

  playSubterraneanWaterwheelSplash(options = {}) {
    this._syntheticEventCounters.waterwheelSplashes += 1;
    this._v18FoleyCounters.waterwheelSplashes += 1;
    if (!this._isSfxReady() || !this.ctx) {
      return { played: false, count: this._syntheticEventCounters.waterwheelSplashes };
    }
    const vol = clampRange(options.volume, 0.02, 0.45, 0.13);
    // Wooden paddle creak + rushing aqueduct splash
    this._tone(168, 118, 0.14, 'triangle', vol * 0.55, 0.0, true);
    this._shapedNoise({
      white: false,
      filterType: 'bandpass',
      fStart: 520,
      fMiddle: 880,
      fEnd: 340,
      q: 1.35,
      dur: 0.48,
      attack: 0.06,
      vol,
      delay: 0.02,
      sendReverb: true
    });
    return { played: true, count: this._syntheticEventCounters.waterwheelSplashes };
  }

  syncWeatherAndSubterraneanAcoustics(params = {}) {
    const baseReport = super.syncWeatherAndSubterraneanAcoustics(params);
    const wp = resolveV18WeatherAcousticProfile(baseReport.weatherId);
    const inten = clamp01(baseReport.intensity);
    const floor = baseReport.dungeonStratumFloor || 0;
    const sp = floor >= 1 ? SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES[floor] : null;
    const immediate = Boolean(params.immediate);

    if (this._fantasyLayers && this.ctx && this.ctx.state !== 'closed') {
      try {
        const now = this.ctx.currentTime;
        const tau = immediate ? 0.02 : 0.38;
        const L = this._fantasyLayers;

        const isSurface = floor === 0;
        const rainMaster = isSurface
          ? Math.max(wp.rainLeafDrizzleWeight, wp.downpourStormWeight) * (0.35 + 0.65 * inten) * 0.28
          : 0.0;
        const drizzleSub = isSurface ? wp.rainLeafDrizzleWeight * 0.52 : 0.0;
        const downpourSub = isSurface ? wp.downpourStormWeight * 0.76 : 0.0;
        const blizzardBoost = isSurface
          ? Math.max(this._terrainState.alpineWeight * 0.24, wp.blizzardHowlWeight * inten * 0.28)
          : 0.0;
        const streamTarget = sp ? sp.waterwheelStreamWeight * 0.24 : 0.0;

        if (immediate) {
          L.rainWeatherBusGain.gain.setValueAtTime(rainMaster, now);
          L.leafDrizzleSubGain.gain.setValueAtTime(drizzleSub, now);
          L.downpourSubGain.gain.setValueAtTime(downpourSub, now);
          L.alpineBusGain.gain.setValueAtTime(blizzardBoost, now);
          L.subterraneanStreamBusGain.gain.setValueAtTime(streamTarget, now);
        } else {
          L.rainWeatherBusGain.gain.setTargetAtTime(rainMaster, now, tau);
          L.leafDrizzleSubGain.gain.setTargetAtTime(drizzleSub, now, tau);
          L.downpourSubGain.gain.setTargetAtTime(downpourSub, now, tau);
          L.alpineBusGain.gain.setTargetAtTime(blizzardBoost, now, tau);
          L.subterraneanStreamBusGain.gain.setTargetAtTime(streamTarget, now, tau);
        }
      } catch (_err) {
        // Ignore partial mock scheduling edge cases
      }
    }

    // Trigger characteristic immediate acoustic signature cue on transition when audio is unlocked
    if (this._isSfxReady() && params.triggerTransitionAccent !== false) {
      if (floor >= 1) {
        this.playSubterraneanCavernWaterdrop({ floor });
        if (sp && sp.waterwheelStreamWeight >= 0.45) {
          this.playSubterraneanWaterwheelSplash({ volume: 0.12 });
        }
      } else if (wp.id === 'thunder_tempest_lightning') {
        this.playDistantRollingThunder({ intensity: Math.max(0.4, inten) });
      } else if (wp.id === 'summer_sunshower_rainbow_mist' || wp.id === 'monsoon_downpour_storm') {
        this.playRainOnLeavesPatter({ volume: 0.10 });
      } else if (wp.id === 'isekai_mana_aurora_spore_tide' || wp.id === 'spring_blossom_petal_gust') {
        this.playManaAuroraCrystalChimes({ volume: 0.085 });
      } else if (wp.id === 'eclipse_crimson_miasma') {
        this.playSunkenFuneralBellToll({ fundamentalHz: 98.0, volume: 0.11 });
      }
    }

    return {
      ...baseReport,
      weatherProfile: wp,
      subterraneanProfile: sp
    };
  }

  // =========================================================================
  // V19 Multi-Layer Spatial Nature Soundscape Engine (16 Sources + Indoor Mix)
  // =========================================================================

  _initV19MultiBiomeNatureLayers() {
    if (!this.ctx || !this.musicGain || this._v19NatureLayers) return;
    try {
      const pinkBuf = this._getPinkNoiseBuffer();
      const whiteBuf = this._getWhiteNoiseBuffer();
      if (!pinkBuf || !whiteBuf) return;

      const extDest = this.exteriorAmbienceBus || this.musicGain;
      const sources = [];

      const makeFilteredNoiseLayer = (useWhite, rate, filterType, freqHz, qVal, lfoHz = 0, lfoDepthHz = 0) => {
        const src = this.ctx.createBufferSource();
        src.buffer = useWhite ? whiteBuf : pinkBuf;
        src.loop = true;
        src.playbackRate.value = rate;

        const filt = this.ctx.createBiquadFilter();
        filt.type = filterType;
        filt.frequency.value = freqHz;
        filt.Q.value = qVal;

        const busGain = this.ctx.createGain();
        busGain.gain.value = 0.0;

        if (lfoHz > 0 && lfoDepthHz > 0) {
          const lfo = this.ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.value = lfoHz;
          const depth = this.ctx.createGain();
          depth.gain.value = lfoDepthHz;
          lfo.connect(depth);
          depth.connect(filt.frequency);
          lfo.start(0);
          sources.push(lfo);
        }

        src.connect(filt);
        filt.connect(busGain);
        busGain.connect(extDest);
        src.start(0);
        sources.push(src);
        return { busGain, filt };
      };

      // [1] Shallow Pebble Brook Babble continuous crisp dual-band stream
      const pebbleBrook = makeFilteredNoiseLayer(false, 1.12, 'bandpass', 1280, 1.85, 2.35, 390);

      // [2] High-Drop Waterfall 3D Spatial Plunge (lowpass 105Hz) + Mist Spray (bandpass 1680Hz) + StereoPanner
      const waterfallGain = this.ctx.createGain();
      waterfallGain.gain.value = 0.0;
      let waterfallPanner = null;
      if (typeof this.ctx.createStereoPanner === 'function') {
        waterfallPanner = this.ctx.createStereoPanner();
        waterfallPanner.pan.value = 0.0;
        waterfallGain.connect(waterfallPanner);
        waterfallPanner.connect(extDest);
      } else {
        waterfallGain.connect(extDest);
      }
      const wfPlungeSrc = this.ctx.createBufferSource();
      wfPlungeSrc.buffer = pinkBuf;
      wfPlungeSrc.loop = true;
      wfPlungeSrc.playbackRate.value = 0.62;
      const wfLow = this.ctx.createBiquadFilter();
      wfLow.type = 'lowpass';
      wfLow.frequency.value = 108;
      wfLow.Q.value = 1.4;
      const wfMistSrc = this.ctx.createBufferSource();
      wfMistSrc.buffer = whiteBuf;
      wfMistSrc.loop = true;
      wfMistSrc.playbackRate.value = 0.94;
      const wfMistBp = this.ctx.createBiquadFilter();
      wfMistBp.type = 'bandpass';
      wfMistBp.frequency.value = 1680;
      wfMistBp.Q.value = 0.95;
      const wfMistSub = this.ctx.createGain();
      wfMistSub.gain.value = 0.36;
      wfPlungeSrc.connect(wfLow);
      wfLow.connect(waterfallGain);
      wfMistSrc.connect(wfMistBp);
      wfMistBp.connect(wfMistSub);
      wfMistSub.connect(waterfallGain);
      wfPlungeSrc.start(0);
      wfMistSrc.start(0);
      sources.push(wfPlungeSrc, wfMistSrc);

      // [4] Voyage Ship-Deck Hull Wash Bed
      const voyageDeck = makeFilteredNoiseLayer(false, 0.88, 'bandpass', 310, 1.25, 0.24, 95);

      // [5] Conifer Pine Forest Deep Needle Sough
      const coniferPine = makeFilteredNoiseLayer(false, 0.68, 'bandpass', 340, 2.1, 0.076, 110);

      // [6] Broadleaf Forest Canopy Leaf-Friction Rustle
      const broadleafCanopy = makeFilteredNoiseLayer(true, 0.86, 'bandpass', 1820, 1.55, 0.19, 420);

      // [7] Plains Tallgrass & Wheat-Wave Silky Breeze
      const plainsTallgrass = makeFilteredNoiseLayer(true, 0.74, 'bandpass', 920, 1.15, 0.12, 260);

      // [10] Summer Noon Canopy Cicada Continuous Breathing Chorus
      const cicadaCanopy = makeFilteredNoiseLayer(true, 1.04, 'bandpass', 4180, 5.2, 0.17, 290);

      // [15] Market Teastall Soft Hearth & Crowd Formant Bed
      const marketTeastall = makeFilteredNoiseLayer(false, 0.79, 'bandpass', 520, 2.4, 0.31, 120);

      // [17] Summer Clear-Night Firefly Meadow Breeze & Soft Distant Insect Shimmer Bed
      const summerNightFirefly = makeFilteredNoiseLayer(true, 0.72, 'bandpass', 810, 1.45, 0.09, 180);

      // [21] Subterranean Dark-River Cavern Low Resonance Bed (bypasses outdoor roof occlusion)
      const subDarkRiverSrc = this.ctx.createBufferSource();
      subDarkRiverSrc.buffer = pinkBuf;
      subDarkRiverSrc.loop = true;
      subDarkRiverSrc.playbackRate.value = 0.56;
      const subDarkRiverLp = this.ctx.createBiquadFilter();
      subDarkRiverLp.type = 'lowpass';
      subDarkRiverLp.frequency.value = 132;
      subDarkRiverLp.Q.value = 1.65;
      const subterraneanDarkRiverGain = this.ctx.createGain();
      subterraneanDarkRiverGain.gain.value = 0.0;
      subDarkRiverSrc.connect(subDarkRiverLp);
      subDarkRiverLp.connect(subterraneanDarkRiverGain);
      subterraneanDarkRiverGain.connect(this.musicGain);
      subDarkRiverSrc.start(0);
      sources.push(subDarkRiverSrc);

      // [23] Blast Furnace 1380C Combustion Draft Proximity Bed
      const blastFurnaceRoar = makeFilteredNoiseLayer(false, 0.64, 'lowpass', 235, 1.6, 0.42, 65);

      // [28] Grand Restaurant Sizzling Cast-Iron Platter Warmth Bed
      const restaurantSizzleBed = makeFilteredNoiseLayer(true, 0.96, 'bandpass', 3350, 1.2, 0.28, 380);

      this._v19NatureLayers = {
        pebbleBrookGain: pebbleBrook.busGain,
        waterfallGain,
        waterfallPanner,
        voyageDeckGain: voyageDeck.busGain,
        coniferPineGain: coniferPine.busGain,
        broadleafCanopyGain: broadleafCanopy.busGain,
        plainsTallgrassGain: plainsTallgrass.busGain,
        cicadaCanopyGain: cicadaCanopy.busGain,
        marketTeastallGain: marketTeastall.busGain,
        summerNightFireflyGain: summerNightFirefly.busGain,
        subterraneanDarkRiverGain,
        blastFurnaceRoarGain: blastFurnaceRoar.busGain,
        restaurantSizzleBedGain: restaurantSizzleBed.busGain,
        sources,
      };
    } catch (_err) {
      this._v19NatureLayers = null;
    }
  }

  /**
   * Dynamically blends all 16 WebAudio nature & human-hearth soundscape sources
   * according to live Biome x Hour-of-Day x Season/Weather x 3D Proximity to
   * Creek / Waterfall / Coast / Ship-Deck / Blacksmith / Market / Companion Pet.
   */
  updateSpatialNatureSoundscape(context = {}) {
    const st = this._v19NatureState;
    const biome = String(context.biome ?? st.biome ?? 'plains').toLowerCase();
    const hourRaw = Number(context.hourOfDay ?? st.hourOfDay ?? 9.5);
    const hour = Number.isFinite(hourRaw) ? ((hourRaw % 24) + 24) % 24 : 9.5;
    const season = String(context.season ?? st.season ?? 'spring').toLowerCase();
    const immediate = Boolean(context.immediate);

    if (context.weatherId !== undefined) {
      this.syncWeatherAndSubterraneanAcoustics({
        weatherId: context.weatherId,
        intensity: context.weatherIntensity ?? 0.75,
        dungeonStratumFloor: context.dungeonStratumFloor ?? 0,
        immediate,
        triggerTransitionAccent: false,
      });
    }

    if (context.listenerPos) {
      this.setListenerPosition(context.listenerPos);
    }

    const creekDist = clampRange(context.creekDistanceM ?? st.creekDistanceM, 0, 9999, 999);
    let wfDist = clampRange(context.waterfallDistanceM ?? st.waterfallDistanceM, 0, 9999, 999);
    let wfPan = clampRange(context.waterfallPan ?? st.waterfallPan, -1, 1, 0);
    if (context.waterfallPos && this.listenerPos) {
      const sp3d = computeSpatial3DAttenuationAndPan(context.waterfallPos, this.listenerPos, {
        refDistance: 16,
        maxDistance: 210,
      });
      wfDist = sp3d.distanceMeters;
      wfPan = sp3d.pan;
    }
    const coastDist = clampRange(context.coastDistanceM ?? st.coastDistanceM, 0, 9999, 999);
    const forestDensity = clamp01(context.forestDensity ?? st.forestDensity);
    const onShipDeck = context.onShipDeck !== undefined ? Boolean(context.onShipDeck) : st.onShipDeck;
    const shipSpeedKnots = clampRange(context.shipSpeedKnots ?? st.shipSpeedKnots, 0, 30, onShipDeck ? 7.5 : 0);
    const sailTrimRatio = clamp01(context.sailTrimRatio ?? st.sailTrimRatio ?? (onShipDeck && shipSpeedKnots > 2 ? 0.85 : 0));
    const dungeonFloor = Math.max(
      0,
      Math.floor(Number(context.dungeonStratumFloor ?? this._weatherAcousticState?.dungeonStratumFloor ?? st.dungeonStratumFloor ?? 0) || 0)
    );
    const smithDist = clampRange(context.blacksmithDistanceM ?? st.blacksmithDistanceM, 0, 9999, 999);
    const marketDist = clampRange(context.marketTeastallDistanceM ?? st.marketTeastallDistanceM, 0, 9999, 999);
    const miningDist = clampRange(context.miningNodeDistanceM ?? st.miningNodeDistanceM, 0, 9999, 999);
    const furnaceDist = clampRange(context.blastFurnaceDistanceM ?? context.blacksmithDistanceM ?? st.blastFurnaceDistanceM, 0, 9999, 999);
    const crucibleDist = clampRange(context.moltenCrucibleDistanceM ?? furnaceDist, 0, 9999, 999);
    const alchemyDist = clampRange(context.alchemyBenchDistanceM ?? st.alchemyBenchDistanceM, 0, 9999, 999);
    const dyeDist = clampRange(context.dyeWorkshopDistanceM ?? st.dyeWorkshopDistanceM, 0, 9999, 999);
    const restaurantDist = clampRange(context.restaurantDistanceM ?? st.restaurantDistanceM, 0, 9999, 999);
    const tavernDist = clampRange(context.tavernDistanceM ?? st.tavernDistanceM, 0, 9999, 999);
    const auctionDist = clampRange(context.auctionHouseDistanceM ?? st.auctionHouseDistanceM, 0, 9999, 999);
    const petType = context.companionPetType !== undefined ? context.companionPetType : st.companionPetType;

    // 1..4: Four-Tier Water & Maritime Weights
    const isSurface = dungeonFloor === 0;
    const wBrook = isSurface ? computeInverseSquare3DWaterGain(creekDist, 10.0, 68.0) : 0.0;
    const wWaterfall = isSurface ? computeInverseSquare3DWaterGain(wfDist, 18.0, 210.0) : 0.0;
    const wCoastSurf = isSurface
      ? Math.max(
          computeInverseSquare3DWaterGain(coastDist, 24.0, 180.0),
          biome.includes('coast') || biome.includes('beach') ? 0.82 : 0.0
        )
      : 0.0;
    const wVoyageDeck = isSurface && onShipDeck ? clamp01(0.45 + shipSpeedKnots * 0.055) : 0.0;

    // 5..7: Differentiated Vegetation Wind Weights
    const isConifer = biome.includes('conifer') || biome.includes('pine') || biome.includes('alpine') || biome.includes('taiga');
    const isBroadleaf = biome.includes('broadleaf') || biome.includes('forest') || biome.includes('woods') || biome.includes('grove');
    const isPlains = biome.includes('plain') || biome.includes('meadow') || biome.includes('wheat') || biome.includes('steppe') || (!isConifer && !isBroadleaf && !onShipDeck);

    const wConifer = isSurface && isConifer ? clamp01(0.35 + forestDensity * 0.65) : 0.0;
    const wBroadleaf = isSurface && !isConifer && isBroadleaf ? clamp01(0.35 + forestDensity * 0.65) : 0.0;
    const wPlainsGrass = isSurface && isPlains && !onShipDeck ? 0.62 : 0.0;

    // 8..13: Diurnal Bird, Insect & Wildlife Vitality Weights
    const wp = resolveV18WeatherAcousticProfile(this._weatherAcousticState?.weatherId);
    const stormDamp = clamp01(1.0 - wp.downpourStormWeight * 0.85 - wp.blizzardHowlWeight * 0.95);
    const isClearFairWeather =
      wp.downpourStormWeight < 0.15 &&
      wp.rainLeafDrizzleWeight < 0.25 &&
      wp.blizzardHowlWeight < 0.15;
    const isDawnMorning = hour >= 5.0 && hour <= 10.5;
    const isDaytime = hour >= 6.5 && hour <= 18.0;
    const isHotAfternoon = (season === 'summer' || biome.includes('grove') || biome.includes('forest')) && hour >= 10.5 && hour <= 17.5;
    const isDuskOrNight = hour >= 17.5 || hour <= 4.8;
    const isDeepNight = hour >= 19.0 || hour <= 4.5;

    const wSongbird = isSurface && isDawnMorning && !onShipDeck ? clamp01((0.45 + forestDensity * 0.55) * stormDamp) : (isSurface && isDaytime && forestDensity > 0.4 ? 0.25 * stormDamp : 0.0);
    const wWoodpecker = isSurface && isDaytime && (isConifer || isBroadleaf || forestDensity >= 0.45) ? clamp01(forestDensity * 0.78 * stormDamp) : 0.0;
    const wCicada = isSurface && isHotAfternoon && season === 'summer' && forestDensity >= 0.25 ? clamp01((0.4 + forestDensity * 0.6) * stormDamp) : 0.0;
    const wCricket = isSurface && isDuskOrNight && season !== 'winter' && !onShipDeck ? clamp01(0.75 * stormDamp) : 0.0;
    const wFrog = isSurface && isDuskOrNight && season !== 'winter' && (wBrook > 0.12 || biome.includes('river') || biome.includes('marsh')) ? clamp01(Math.max(wBrook, 0.58) * (1 - wp.blizzardHowlWeight)) : 0.0;
    const wOwlOrSeagull = isSurface && (onShipDeck || wCoastSurf > 0.25)
      ? clamp01(Math.max(wCoastSurf, wVoyageDeck) * 0.85)
      : (isSurface && isDuskOrNight && (isConifer || isBroadleaf || forestDensity >= 0.4) ? clamp01(forestDensity * 0.8 * stormDamp) : 0.0);

    // 14..16: Human Hearth & Companion Pet Weights
    const wBlacksmith = isSurface ? computeInverseSquare3DWaterGain(smithDist, 12.0, 90.0) : 0.0;
    const wMarketTeastall = isSurface ? computeInverseSquare3DWaterGain(marketDist, 14.0, 95.0) : 0.0;
    const wCompanionPet = petType ? 0.72 : 0.0;

    // 17..30: V19 Expanded 14 Pelagic, Subterranean, Artisan Trade & Civic Soundscape Weights
    // [17] Summer Clear-Night Firefly Meadow Cricket Chorus (STRICTLY night + clear/fair weather only)
    const wSummerNightFirefly =
      isSurface && isDeepNight && isClearFairWeather && season !== 'winter' && !onShipDeck
        ? clamp01((season === 'summer' ? 0.88 : 0.68) * (isPlains || isBroadleaf ? 1.0 : 0.72))
        : 0.0;
    // [18..20] Pelagic Seafaring Oak Hull Creak, Canvas Sail Wind Snap & Distant Baleen Whale
    const wSeafaringHullCreak = isSurface && onShipDeck ? clamp01(0.42 + shipSpeedKnots * 0.058) : 0.0;
    const wCanvasSailSnap = isSurface && onShipDeck && sailTrimRatio > 0.08 ? clamp01(0.32 + sailTrimRatio * 0.62) : 0.0;
    const wPelagicWhale =
      isSurface && (onShipDeck || biome.includes('pelagic') || biome.includes('deep_ocean'))
        ? clamp01((onShipDeck ? 0.54 : 0.38) * stormDamp)
        : 0.0;
    // [21] Sparse Subterranean Cavern Stalactite Drip & Dark-River Echo
    const wSubterraneanDarkRiver =
      dungeonFloor >= 1 || biome.includes('subterranean') || biome.includes('cavern') || biome.includes('underdark')
        ? clamp01(0.55 + Math.min(6, Math.max(1, dungeonFloor)) * 0.07)
        : 0.0;
    // [22..30] 9 Artisan Trades, Restaurant Skillet, Tavern Toast & Grand Auction House 3D Proximity Weights
    const wMiningPickaxe = computeInverseSquare3DWaterGain(miningDist, 9.0, 76.0);
    const wBlastFurnace = computeInverseSquare3DWaterGain(furnaceDist, 12.0, 95.0);
    const wMoltenCrucible = computeInverseSquare3DWaterGain(crucibleDist, 10.0, 80.0);
    const wBluestoneMortar = computeInverseSquare3DWaterGain(alchemyDist, 7.0, 48.0);
    const wAlembicRetort = computeInverseSquare3DWaterGain(alchemyDist, 7.0, 48.0);
    const wDyeVatSplash = computeInverseSquare3DWaterGain(dyeDist, 8.5, 60.0);
    const wRestaurantSkillet = computeInverseSquare3DWaterGain(restaurantDist, 10.0, 72.0);
    const wTavernToast = computeInverseSquare3DWaterGain(tavernDist, 9.5, 68.0);
    const wAuctionGavel = computeInverseSquare3DWaterGain(auctionDist, 12.0, 88.0);

    const weights = {
      pebble_brook_babble: Number(wBrook.toFixed(4)),
      high_drop_waterfall_roar: Number(wWaterfall.toFixed(4)),
      coastal_tidal_sand_surf: Number(wCoastSurf.toFixed(4)),
      voyage_hull_wave_and_rigging: Number(wVoyageDeck.toFixed(4)),
      alpine_conifer_pine_sough: Number(wConifer.toFixed(4)),
      broadleaf_canopy_leaf_rustle: Number(wBroadleaf.toFixed(4)),
      plains_tallgrass_wheat_breeze: Number(wPlainsGrass.toFixed(4)),
      dawn_songbird_lark_robin: Number(wSongbird.toFixed(4)),
      distant_forest_woodpecker_drum: Number(wWoodpecker.toFixed(4)),
      summer_noon_canopy_cicada: Number(wCicada.toFixed(4)),
      evening_cricket_and_meadow_insects: Number(wCricket.toFixed(4)),
      riverbend_nocturnal_frog_chorus: Number(wFrog.toFixed(4)),
      deep_forest_owl_and_coastal_seagull: Number(wOwlOrSeagull.toFixed(4)),
      blacksmith_distant_anvil_clink: Number(wBlacksmith.toFixed(4)),
      market_teastall_murmur_and_hearth: Number(wMarketTeastall.toFixed(4)),
      companion_hound_pant_and_cat_purr: Number(wCompanionPet.toFixed(4)),
      summer_night_firefly_cricket_chorus: Number(wSummerNightFirefly.toFixed(4)),
      seafaring_wooden_hull_wave_creak: Number(wSeafaringHullCreak.toFixed(4)),
      canvas_sail_wind_snap: Number(wCanvasSailSnap.toFixed(4)),
      distant_baleen_whale_spout_and_call: Number(wPelagicWhale.toFixed(4)),
      subterranean_dark_river_drip_echo: Number(wSubterraneanDarkRiver.toFixed(4)),
      mining_pickaxe_ore_crystal_strike: Number(wMiningPickaxe.toFixed(4)),
      blast_furnace_bellows_and_roar: Number(wBlastFurnace.toFixed(4)),
      molten_crucible_sand_mold_sizzle: Number(wMoltenCrucible.toFixed(4)),
      bluestone_mortar_herb_grind: Number(wBluestoneMortar.toFixed(4)),
      alembic_retort_simmer_bubble: Number(wAlembicRetort.toFixed(4)),
      dye_vat_cloth_dip_splash: Number(wDyeVatSplash.toFixed(4)),
      restaurant_sizzling_skillet_and_clatter: Number(wRestaurantSkillet.toFixed(4)),
      tavern_goblet_toast_clink: Number(wTavernToast.toFixed(4)),
      auction_gavel_strike_and_murmur: Number(wAuctionGavel.toFixed(4)),
    };

    Object.assign(st, {
      biome,
      hourOfDay: hour,
      season,
      creekDistanceM: creekDist,
      waterfallDistanceM: wfDist,
      waterfallPan: wfPan,
      coastDistanceM: coastDist,
      forestDensity,
      onShipDeck,
      shipSpeedKnots,
      sailTrimRatio,
      dungeonStratumFloor: dungeonFloor,
      blacksmithDistanceM: smithDist,
      marketTeastallDistanceM: marketDist,
      miningNodeDistanceM: miningDist,
      blastFurnaceDistanceM: furnaceDist,
      moltenCrucibleDistanceM: crucibleDist,
      alchemyBenchDistanceM: alchemyDist,
      dyeWorkshopDistanceM: dyeDist,
      restaurantDistanceM: restaurantDist,
      tavernDistanceM: tavernDist,
      auctionHouseDistanceM: auctionDist,
      companionPetType: petType,
      activeSourceWeights: weights,
    });

    // Optional live Bardic Performance / Tavern Bard <= 10m Smart -11.5 dB BGM Ducking bridge
    if (context.bardicPerformance !== undefined || context.nearbyBardDistanceM !== undefined) {
      const bpArg =
        context.bardicPerformance && typeof context.bardicPerformance === 'object'
          ? {
              ...context.bardicPerformance,
              nearbyBardDistanceM:
                context.bardicPerformance.nearbyBardDistanceM ?? context.nearbyBardDistanceM,
              immediate,
            }
          : {
              isPlayerPerforming: Boolean(context.bardicPerformance),
              nearbyBardDistanceM: context.nearbyBardDistanceM,
              immediate,
            };
      st.nearbyBardDistanceM = bpArg.nearbyBardDistanceM ?? null;
      this.setBardicLivePerformanceDucking(bpArg);
    }

    // Sync coastal surf weight with existing Layer A ocean surf bus too
    if (wCoastSurf > 0 || this._terrainState.oceanWeight > 0) {
      this._terrainState.oceanWeight = Math.max(wCoastSurf, context.oceanWeight ?? 0);
      this._applyTerrainLayerGains(immediate);
    }

    if (context.indoorEnclosure && typeof context.indoorEnclosure === 'object') {
      this.setListenerIndoorEnclosureState({ ...context.indoorEnclosure, immediate });
    }

    // Schedule smooth click-free continuous bus crossfades
    if (this._v19NatureLayers && this.ctx && this.ctx.state !== 'closed') {
      const now = Math.max(0, Number(this.ctx.currentTime) || 0);
      const tau = immediate ? 0.02 : 0.35;
      const NL = this._v19NatureLayers;
      this._safeScheduleParam(NL.pebbleBrookGain?.gain, wBrook * 0.22, now, tau, immediate);
      this._safeScheduleParam(NL.waterfallGain?.gain, wWaterfall * 0.34, now, tau, immediate);
      if (NL.waterfallPanner?.pan) {
        this._safeScheduleParam(NL.waterfallPanner.pan, wfPan, now, 0.15, immediate);
      }
      this._safeScheduleParam(NL.voyageDeckGain?.gain, wVoyageDeck * 0.20, now, tau, immediate);
      this._safeScheduleParam(NL.coniferPineGain?.gain, wConifer * 0.20, now, tau, immediate);
      this._safeScheduleParam(NL.broadleafCanopyGain?.gain, wBroadleaf * 0.16, now, tau, immediate);
      this._safeScheduleParam(NL.plainsTallgrassGain?.gain, wPlainsGrass * 0.12, now, tau, immediate);
      this._safeScheduleParam(NL.cicadaCanopyGain?.gain, wCicada * 0.11, now, tau, immediate);
      this._safeScheduleParam(NL.marketTeastallGain?.gain, wMarketTeastall * 0.16, now, tau, immediate);
      this._safeScheduleParam(NL.summerNightFireflyGain?.gain, wSummerNightFirefly * 0.13, now, tau, immediate);
      this._safeScheduleParam(NL.subterraneanDarkRiverGain?.gain, wSubterraneanDarkRiver * 0.18, now, tau, immediate);
      this._safeScheduleParam(NL.blastFurnaceRoarGain?.gain, wBlastFurnace * 0.19, now, tau, immediate);
      this._safeScheduleParam(NL.restaurantSizzleBedGain?.gain, wRestaurantSkillet * 0.14, now, tau, immediate);
    }

    // Trigger characteristic spatial cues when requested (`triggerSampleAccents: true`)
    if (context.triggerSampleAccents && this._isSfxReady()) {
      if (wBrook > 0.15) this.playPebbleBrookBabbleAccent({ volume: 0.08 * wBrook });
      if (wCoastSurf > 0.25) this.triggerCoastalTidalWaveCycle({ volume: 0.11 * wCoastSurf, periodSec: 7.5 });
      if (wVoyageDeck > 0.2) {
        this.playVoyageHullWaveSlap({ volume: 0.13 * wVoyageDeck });
        this.playVoyageRiggingTimberCreak({ volume: 0.09 * wVoyageDeck });
        this.playSeafaringWoodenHullWaveCreak({ volume: 0.105 * wSeafaringHullCreak });
      }
      if (wCanvasSailSnap > 0.2) this.playCanvasSailWindSnap({ volume: 0.11 * wCanvasSailSnap });
      if (wPelagicWhale > 0.25) this.playDistantBaleenWhaleSpoutAndCall({ volume: 0.088 * wPelagicWhale });
      if (wSummerNightFirefly > 0.2) this.playSummerNightFireflyCricketChorus({ volume: 0.052 * wSummerNightFirefly });
      if (wSubterraneanDarkRiver > 0.2) this.playSubterraneanDarkRiverDripEcho({ volume: 0.085 * wSubterraneanDarkRiver });
      if (wSongbird > 0.2) this.playDawnSongbirdCall({ volume: 0.07 * wSongbird });
      if (wWoodpecker > 0.2) this.playDistantForestWoodpeckerDrum({ volume: 0.055 * wWoodpecker });
      if (wCicada > 0.2) this.playSummerCicadaChorusSwell({ volume: 0.05 * wCicada });
      if (wCricket > 0.2) this.playEveningCricketStridulation({ volume: 0.045 * wCricket });
      if (wFrog > 0.2) this.playRiverbendFrogCroak({ volume: 0.065 * wFrog });
      if (wOwlOrSeagull > 0.2) {
        if (onShipDeck || wCoastSurf > 0.25) {
          this.playDistantSeagullCry({ volume: 0.09 * wOwlOrSeagull, calls: 2 });
        } else {
          this.playNocturnalForestOwlHoot({ volume: 0.07 * wOwlOrSeagull });
        }
      }
      if (wBlacksmith > 0.1) this.playNearbyBlacksmithAnvilClink({ distanceMeters: smithDist });
      if (wMarketTeastall > 0.15) this.playMarketTeastallMurmurAndHearth({ volume: 0.06 * wMarketTeastall });
      if (wMiningPickaxe > 0.12) this.playMiningPickaxeOreCrystalStrike({ distanceMeters: miningDist });
      if (wBlastFurnace > 0.12) this.playBlastFurnaceBellowsAndRoar({ distanceMeters: furnaceDist });
      if (wMoltenCrucible > 0.15) this.playMoltenCrucibleSandMoldSizzle({ distanceMeters: crucibleDist });
      if (wBluestoneMortar > 0.15) {
        this.playBluestoneMortarHerbGrind({ distanceMeters: alchemyDist });
        this.playAlembicRetortSimmerBubble({ distanceMeters: alchemyDist });
      }
      if (wDyeVatSplash > 0.15) this.playDyeVatClothDipSplash({ distanceMeters: dyeDist });
      if (wRestaurantSkillet > 0.15) this.playRestaurantSizzlingSkilletAndClatter({ distanceMeters: restaurantDist });
      if (wTavernToast > 0.15) this.playTavernGobletToastClink({ distanceMeters: tavernDist });
      if (wAuctionGavel > 0.15) this.playAuctionGavelStrikeAndMurmur({ distanceMeters: auctionDist });
      if (petType === 'hound' || petType === 'both') this.playCompanionHoundHappyPant();
      if (petType === 'cat' || petType === 'both') this.playCompanionCatWarmPurr();
    }

    return this.getNatureSoundscapeTelemetry();
  }

  _tickV19NatureAndIndoorAccents(now) {
    const st = this._v19NatureState;
    const w = st.activeSourceWeights;

    // Indoor cozy room accents (hearth crackle, pendulum wooden clock, muffled roof-tile rain)
    if (this._indoorEnclosureState?.isIndoors && now >= this._nextIndoorRoomAccentTime) {
      this._nextIndoorRoomAccentTime = now + 1.8 + Math.random() * 1.6;
      if (this._indoorEnclosureState.hasWallClock) {
        this.playIndoorWoodenClockTickTock({ volume: 0.05 });
      }
      if (this._indoorEnclosureState.hasFireplace && Math.random() < 0.65) {
        this.playIndoorFireplaceCrackle({ volume: 0.075 });
      }
      if (this._indoorEnclosureState.roofTileRainGain > 0.04) {
        this.playIndoorRoofTileRainPatter({ roofMaterial: this._indoorEnclosureState.roofMaterial, volume: 0.08 });
      }
    }

    if (w.voyage_hull_wave_and_rigging >= 0.2 && now >= this._nextShipDeckCreakTime) {
      this._nextShipDeckCreakTime = now + 2.4 + Math.random() * 2.2;
      this.playVoyageHullWaveSlap({ volume: 0.12 * w.voyage_hull_wave_and_rigging });
      if (w.seafaring_wooden_hull_wave_creak >= 0.2) {
        this.playSeafaringWoodenHullWaveCreak({ volume: 0.10 * w.seafaring_wooden_hull_wave_creak });
      } else if (Math.random() < 0.65) {
        this.playVoyageRiggingTimberCreak({ volume: 0.085 * w.voyage_hull_wave_and_rigging });
      }
    }

    if (w.canvas_sail_wind_snap >= 0.22 && now >= this._nextSailSnapTime) {
      this._nextSailSnapTime = now + 4.8 + Math.random() * 4.2;
      this.playCanvasSailWindSnap({ volume: 0.11 * w.canvas_sail_wind_snap });
    }

    if (w.distant_baleen_whale_spout_and_call >= 0.25 && now >= this._nextWhaleSpoutTime) {
      this._nextWhaleSpoutTime = now + 14.0 + Math.random() * 11.0;
      this.playDistantBaleenWhaleSpoutAndCall({
        volume: 0.085 * w.distant_baleen_whale_spout_and_call,
        pan: (Math.random() * 1.3) - 0.65,
      });
    }

    if (w.summer_night_firefly_cricket_chorus >= 0.22 && now >= this._nextFireflyNightChorusTime) {
      this._nextFireflyNightChorusTime = now + 3.0 + Math.random() * 2.6;
      this.playSummerNightFireflyCricketChorus({
        volume: 0.05 * w.summer_night_firefly_cricket_chorus,
        pan: (Math.random() * 1.2) - 0.6,
      });
    }

    if (w.subterranean_dark_river_drip_echo >= 0.22 && now >= this._nextSubterraneanRiverDripTime) {
      this._nextSubterraneanRiverDripTime = now + 3.4 + Math.random() * 3.2;
      this.playSubterraneanDarkRiverDripEcho({
        volume: 0.085 * w.subterranean_dark_river_drip_echo,
        pan: (Math.random() * 1.3) - 0.65,
      });
    }

    if (w.dawn_songbird_lark_robin >= 0.2 && now >= this._nextNatureBirdTime) {
      this._nextNatureBirdTime = now + 3.2 + Math.random() * 3.5;
      this.playDawnSongbirdCall({ volume: 0.065 * w.dawn_songbird_lark_robin, pan: (Math.random() * 1.4) - 0.7 });
    }

    if (w.distant_forest_woodpecker_drum >= 0.25 && now >= this._nextWoodpeckerTime) {
      this._nextWoodpeckerTime = now + 6.5 + Math.random() * 6.0;
      this.playDistantForestWoodpeckerDrum({ volume: 0.055 * w.distant_forest_woodpecker_drum, pan: (Math.random() * 1.2) - 0.6 });
    }

    if (now >= this._nextInsectFrogOwlTime) {
      this._nextInsectFrogOwlTime = now + 2.6 + Math.random() * 2.8;
      if (w.evening_cricket_and_meadow_insects >= 0.25) {
        this.playEveningCricketStridulation({ volume: 0.042 * w.evening_cricket_and_meadow_insects });
      }
      if (w.riverbend_nocturnal_frog_chorus >= 0.25 && Math.random() < 0.65) {
        this.playRiverbendFrogCroak({ volume: 0.06 * w.riverbend_nocturnal_frog_chorus });
      }
      if (w.deep_forest_owl_and_coastal_seagull >= 0.3 && !st.onShipDeck && st.coastDistanceM > 120 && Math.random() < 0.38) {
        this.playNocturnalForestOwlHoot({ volume: 0.068 * w.deep_forest_owl_and_coastal_seagull });
      }
    }

    if ((w.blacksmith_distant_anvil_clink >= 0.12 || w.market_teastall_murmur_and_hearth >= 0.15) && now >= this._nextHumanHearthAccentTime) {
      this._nextHumanHearthAccentTime = now + 2.8 + Math.random() * 2.6;
      if (w.blacksmith_distant_anvil_clink >= 0.12) {
        this.playNearbyBlacksmithAnvilClink({ distanceMeters: st.blacksmithDistanceM });
      }
      if (w.market_teastall_murmur_and_hearth >= 0.15) {
        this.playMarketTeastallMurmurAndHearth({ volume: 0.055 * w.market_teastall_murmur_and_hearth });
      }
    }

    if (now >= this._nextArtisanFoleyTime) {
      this._nextArtisanFoleyTime = now + 3.1 + Math.random() * 2.7;
      if (w.mining_pickaxe_ore_crystal_strike >= 0.15) {
        this.playMiningPickaxeOreCrystalStrike({ distanceMeters: st.miningNodeDistanceM });
      }
      if (w.blast_furnace_bellows_and_roar >= 0.15) {
        this.playBlastFurnaceBellowsAndRoar({ distanceMeters: st.blastFurnaceDistanceM });
      }
      if (w.molten_crucible_sand_mold_sizzle >= 0.2 && Math.random() < 0.55) {
        this.playMoltenCrucibleSandMoldSizzle({ distanceMeters: st.moltenCrucibleDistanceM });
      }
      if (w.bluestone_mortar_herb_grind >= 0.16) {
        if (Math.random() < 0.52) {
          this.playBluestoneMortarHerbGrind({ distanceMeters: st.alchemyBenchDistanceM });
        } else {
          this.playAlembicRetortSimmerBubble({ distanceMeters: st.alchemyBenchDistanceM });
        }
      }
      if (w.dye_vat_cloth_dip_splash >= 0.16 && Math.random() < 0.65) {
        this.playDyeVatClothDipSplash({ distanceMeters: st.dyeWorkshopDistanceM });
      }
    }

    if (now >= this._nextTavernRestaurantTime) {
      this._nextTavernRestaurantTime = now + 2.9 + Math.random() * 2.8;
      if (w.restaurant_sizzling_skillet_and_clatter >= 0.15) {
        this.playRestaurantSizzlingSkilletAndClatter({ distanceMeters: st.restaurantDistanceM });
      }
      if (w.tavern_goblet_toast_clink >= 0.15 && Math.random() < 0.72) {
        this.playTavernGobletToastClink({ distanceMeters: st.tavernDistanceM });
      }
      if (w.auction_gavel_strike_and_murmur >= 0.18 && Math.random() < 0.45) {
        this.playAuctionGavelStrikeAndMurmur({ distanceMeters: st.auctionHouseDistanceM });
      }
    }

    if (w.companion_hound_pant_and_cat_purr >= 0.2 && now >= this._nextCompanionPetTime) {
      this._nextCompanionPetTime = now + 4.2 + Math.random() * 3.4;
      if (st.companionPetType === 'hound' || st.companionPetType === 'both') {
        this.playCompanionHoundHappyPant();
      }
      if (st.companionPetType === 'cat' || st.companionPetType === 'both') {
        this.playCompanionCatWarmPurr();
      }
    }
  }

  getNatureSoundscapeTelemetry() {
    return {
      totalRegisteredSources: Object.keys(V19_SIXTEEN_NATURE_SOUNDSCAPE_SOURCES).length,
      totalExpandedSpatialFoleySources: Object.keys(V19_SPATIAL_FOLEY_AND_AMBIENCE_14).length,
      totalUnifiedSpatialSources30: Object.keys(V19_ALL_THIRTY_SPATIAL_SOUNDSCAPE_SOURCES).length,
      biome: this._v19NatureState.biome,
      hourOfDay: this._v19NatureState.hourOfDay,
      season: this._v19NatureState.season,
      onShipDeck: this._v19NatureState.onShipDeck,
      dungeonStratumFloor: this._v19NatureState.dungeonStratumFloor,
      creekDistanceM: this._v19NatureState.creekDistanceM,
      waterfallDistanceM: this._v19NatureState.waterfallDistanceM,
      coastDistanceM: this._v19NatureState.coastDistanceM,
      activeSourceWeights: { ...this._v19NatureState.activeSourceWeights },
      indoorEnclosure: this.getListenerIndoorEnclosureState(),
      bardicDucking: this.getBardicLivePerformanceDuckingState(),
      hasDynamicsCompressor: Boolean(this.masterCompressor),
      v19NatureCounters: { ...this._v19NatureCounters },
      v19SpatialFoleyCounters: { ...this._v19SpatialFoleyCounters },
    };
  }

  getFantasyAudioTelemetry() {
    return {
      unlocked: Boolean(this.unlocked),
      muted: Boolean(this.muted),
      hasAudioContext: Boolean(this.ctx),
      mood: this.currentMood,
      terrain: this.getTerrainSoundscapeState(),
      hostile: this.getHostileAudioTension(),
      regionalScore: this.getRegionalAudioTelemetry(),
      weatherAndSubterranean: this.getWeatherAndSubterraneanAcousticsState(),
      natureSoundscapeAndOcclusion: this.getNatureSoundscapeTelemetry(),
      bardicDucking: this.getBardicLivePerformanceDuckingState(),
      counters: { ...this._syntheticEventCounters },
    };
  }

  dispose() {
    if (this._v19NatureLayers?.sources) {
      for (const src of this._v19NatureLayers.sources) {
        try { src.stop(); } catch (_e) {}
      }
    }
    this._v19NatureLayers = null;
    if (this._fantasyAmbientTimer) {
      clearInterval(this._fantasyAmbientTimer);
      this._fantasyAmbientTimer = null;
    }
    if (this._fantasyLayers?.sources) {
      for (const src of this._fantasyLayers.sources) {
        try {
          src.stop();
        } catch (_err) {
          // Ignore already stopped oscillators/sources
        }
      }
    }
    this._fantasyLayers = null;
    super.dispose();
  }
}

export default ProceduralFantasyAudio;
