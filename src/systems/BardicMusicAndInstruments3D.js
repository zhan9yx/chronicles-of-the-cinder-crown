/**
 * BardicMusicAndInstruments3D.js
 * V19 Chronicles of the Cinder Crown — 36-Song Bardic Repertoire,
 * 12 Precision 0.016m Stepped Micro-Voxel Musical Instrument 3D Models,
 * 12 Physical-Envelope WebAudio Timbre Synthesizers,
 * and Live Player / NPC Free-Play, Auto-Play & Street/Tavern Busking Director.
 *
 * Architectural & Visual Hygiene Guarantees:
 *   1. 100% Stepped 0.016m Micro-Voxel 3D Instrument & Prop Meshes:
 *      All 12 instruments, articulated bows/mallets/bellows, upturned busking tip hats,
 *      tossed copper/silver coins, and luthier display stands are rasterized into
 *      `MicroVoxelVolume` grids and meshed via `buildGreedyVoxelGeometry` (`0` smooth
 *      non-voxel geometry primitives anywhere).
 *   2. 12 Distinct Multi-Partial Physical-Envelope WebAudio Timbre Synthesizers:
 *      Every instrument features an authentic acoustic synthesis topology (plucked gut
 *      lowpass body decay, crystalline harp overtones, breathy chiff + 5.6Hz vibrato flute,
 *      dual-drone nasal double-reed bagpipe, horsehair portamento morin khuur, rosin-bite
 *      spiccato fiddle, triple-chorus musette bellows accordion, plectrum-snap tremolo pipa,
 *      brass-bloom harmonic hunting horn, pitch-drop membrane + bronze-jingle tambourine,
 *      blues-bend tremolo harmonica, and 1:2.756:5.404 inharmonic star-crystal glockenspiel)
 *      with strict `0 NaN` AudioParam validation guards.
 *   3. 36 Multi-Bar Authentic Bardic Songs Across 4 Cultural Categories:
 *      10 Tavern & Market Songs + 8 Maritime Sea Shanties + 10 Four-Realms Pastoral Ballads
 *      + 8 Labyrinth & Ancient Epics, each carrying multi-bar melody notes, chord voicings,
 *      BPM/mode metadata, and a concise <= 32-character two-line lyric couplet.
 *   4. Live 3-Octave Free-Play, Co-op Ensemble Packet Sync & Anti-Farming Busking Crowd AI:
 *      Supports 3-octave keyboard free-play + multiplayer ensemble packet broadcast, sheet
 *      auto-play with 12m NPC crowd gathering & BPM-locked clapping/swaying, 1~8 coin tips
 *      with strict per-settlement & global daily anti-farming caps, and completely silent
 *      black-box hidden affinity memory recording (0 numeric affinity outputs).
 */

import * as THREE from 'three';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import {
  PolymorphicEntityBase,
  hashSeedString32,
  deterministicRoll01,
} from '../registry/PolymorphicBaseClasses.js';
import {
  INTERACTION_KINDS,
  createInteractionSocket,
  composeRigidMat4,
  quatFromEulerXYZ,
  quatFromYaw,
  extractRigidSE3Mat4,
  invertRigidMat4,
  multiplyMat4,
  transformPointMat4,
  extractPositionFromMat4,
  solveHeightAdaptiveContactPose,
  dispatchActorActionTransition,
} from '../physics/InteractionSocket.js';
import {
  INSTRUMENT_AUDIO_BUS_ID,
  InstrumentAudioBridge,
} from '../extensions/companions/InstrumentAudioBridge.js';

export { INSTRUMENT_AUDIO_BUS_ID, InstrumentAudioBridge };

// ============================================================================
// 1. Constants, Scales & Pitch Conversion Utilities
// ============================================================================

export const INSTRUMENT_MICRO_VOXEL_SIZE_M = 0.016;
export const BUSKING_AUDIENCE_RADIUS_M = 12.0;
export const BUSKING_SINGLE_TIP_MIN_COINS = 1;
export const BUSKING_SINGLE_TIP_MAX_COINS = 8;
export const DAILY_SETTLEMENT_BUSKING_CAP_COINS = 18;
export const DAILY_GLOBAL_BUSKING_CAP_COINS = 32;

export const BARDIC_SONG_CATEGORIES = Object.freeze({
  tavern_folk_joy: Object.freeze({
    id: 'tavern_folk_joy',
    labelZh: '市井与酒馆欢歌',
    expectedCount: 10,
    ambientMood: 'festive_warmth',
  }),
  maritime_sea_shanties: Object.freeze({
    id: 'maritime_sea_shanties',
    labelZh: '远洋航海船歌',
    expectedCount: 8,
    ambientMood: 'seafaring_vigor',
  }),
  four_realms_pastoral_ballads: Object.freeze({
    id: 'four_realms_pastoral_ballads',
    labelZh: '四国风土与草原林间民谣',
    expectedCount: 10,
    ambientMood: 'pastoral_serenity',
  }),
  labyrinth_and_ancient_epics: Object.freeze({
    id: 'labyrinth_and_ancient_epics',
    labelZh: '迷宫探险与古老史诗',
    expectedCount: 8,
    ambientMood: 'heroic_reverie',
  }),
});

export const MUSICAL_MODE_INTERVALS = Object.freeze({
  ionian: Object.freeze([0, 2, 4, 5, 7, 9, 11]),
  dorian: Object.freeze([0, 2, 3, 5, 7, 9, 10]),
  mixolydian: Object.freeze([0, 2, 4, 5, 7, 9, 10]),
  aeolian: Object.freeze([0, 2, 3, 5, 7, 8, 10]),
  lydian: Object.freeze([0, 2, 4, 6, 7, 9, 11]),
  pentatonic_major: Object.freeze([0, 2, 4, 7, 9]),
  pentatonic_minor: Object.freeze([0, 3, 5, 7, 10]),
});

const NOTE_SEMITONE_OFFSETS = Object.freeze({
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
});

function clampFinite(value, minVal, maxVal, fallbackVal) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallbackVal;
  return num < minVal ? minVal : num > maxVal ? maxVal : num;
}

export function midiNoteToFrequencyHz(midiNote) {
  const safeMidi = clampFinite(midiNote, 21, 108, 60);
  const hz = 440.0 * Math.pow(2.0, (safeMidi - 69.0) / 12.0);
  return clampFinite(hz, 24.0, 14000.0, 261.6256);
}

export function parseNoteTokenToMidi(token, fallbackMidi = 60) {
  if (typeof token === 'number' && Number.isFinite(token)) {
    return clampFinite(Math.round(token), 21, 108, fallbackMidi);
  }
  const str = String(token || '').trim();
  const match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(str);
  if (!match) return fallbackMidi;
  const pitchKey = match[1].toUpperCase() + (match[2] || '');
  const octave = parseInt(match[3], 10);
  const semi = NOTE_SEMITONE_OFFSETS[pitchKey];
  if (semi === undefined || !Number.isFinite(octave)) return fallbackMidi;
  return clampFinite((octave + 1) * 12 + semi, 21, 108, fallbackMidi);
}

/**
 * Compact helper to build a multi-bar melody sequence from `[noteToken, startBeat, durBeats, vel?, articulation?]` tuples.
 */
function buildMelodyTrack(tuples) {
  return Object.freeze(
    tuples.map((entry, idx) => {
      const midi = parseNoteTokenToMidi(entry[0], 60);
      const beat = clampFinite(entry[1], 0, 512, idx * 0.5);
      const durationBeats = clampFinite(entry[2], 0.125, 16, 0.5);
      const velocity = clampFinite(entry[3] ?? 0.82, 0.15, 1.0, 0.82);
      const articulation = String(entry[4] || 'normal');
      return Object.freeze({
        index: idx,
        note: String(entry[0]),
        midi,
        frequencyHz: Number(midiNoteToFrequencyHz(midi).toFixed(3)),
        beat,
        durationBeats,
        velocity,
        articulation,
      });
    })
  );
}

/**
 * Compact helper to build a multi-bar accompaniment bass & chord track from
 * `[chordLabel, [noteTokens...], startBeat, durBeats, vel?]` tuples.
 */
function buildBassChordTrack(tuples) {
  return Object.freeze(
    tuples.map((entry, idx) => {
      const chordLabel = String(entry[0] || 'I');
      const rawNotes = Array.isArray(entry[1]) ? entry[1] : ['C3', 'G3', 'E4'];
      const midiVoicing = Object.freeze(
        rawNotes.map((n) => parseNoteTokenToMidi(n, 48))
      );
      const beat = clampFinite(entry[2], 0, 512, idx * 2);
      const durationBeats = clampFinite(entry[3], 0.25, 16, 2.0);
      const velocity = clampFinite(entry[4] ?? 0.54, 0.12, 0.95, 0.54);
      return Object.freeze({
        index: idx,
        chordLabel,
        midiVoicing,
        bassMidi: midiVoicing[0] || 48,
        beat,
        durationBeats,
        velocity,
      });
    })
  );
}

// ============================================================================
// 2. Polymorphic Archetype Base Classes & Celestial Luthier Shops
// ============================================================================

export class MusicalInstrumentArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      ...config,
      tags: [...(config.tags || []), 'musical_instrument', config.family || 'acoustic'],
    });
    this.titleZh = String(config.titleZh || config.name || this.id);
    this.family = String(config.family || 'plucked_strings');
    this.originRegionZh = String(config.originRegionZh || '王都天籁坊');
    this.priceGold = Math.max(12, Math.round(Number(config.priceGold) || 45));
    this.voxelScaleM = INSTRUMENT_MICRO_VOXEL_SIZE_M;
    this.playingPoseId = String(config.playingPoseId || 'strumming_lute');
    this.synthVoiceId = String(config.synthVoiceId || this.id);
    this.midiRange = Object.freeze(config.midiRange || [45, 88]);
    this.supportsChords = Boolean(config.supportsChords !== false);
    this.hasArticulatedSubProp = String(config.hasArticulatedSubProp || 'none');
    this.handGripTransform = Object.freeze(
      config.handGripTransform || {
        offset: Object.freeze({ x: 0.04, y: 0.02, z: 0.14 }),
        rotationEuler: Object.freeze({ x: 0.15, y: -0.28, z: 0.42 }),
      }
    );
    this.backCarryTransform = Object.freeze(
      config.backCarryTransform || {
        offset: Object.freeze({ x: -0.06, y: 0.22, z: -0.17 }),
        rotationEuler: Object.freeze({ x: 0.18, y: 3.14, z: -0.52 }),
      }
    );
    this.timbreSummaryZh = String(config.timbreSummaryZh || '温润木质共鸣音色');
  }
}

export class BardicSongArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      ...config,
      tags: [...(config.tags || []), 'bardic_song', config.category || 'tavern_folk_joy'],
    });
    this.titleZh = String(config.titleZh || config.name || this.id);
    this.category = String(config.category || 'tavern_folk_joy');
    this.categoryLabelZh =
      BARDIC_SONG_CATEGORIES[this.category]?.labelZh || '市井与酒馆欢歌';
    this.recommendedInstruments = Object.freeze(
      Array.isArray(config.recommendedInstruments) && config.recommendedInstruments.length > 0
        ? [...config.recommendedInstruments]
        : ['oak_lute']
    );
    this.bpm = clampFinite(config.bpm, 64, 180, 116);
    this.timeSignature = Object.freeze(config.timeSignature || [4, 4]);
    this.modeScale = String(config.modeScale || 'ionian');
    this.keyRootMidi = parseNoteTokenToMidi(config.keyRoot || 60, 60);
    this.lyricsZh = String(config.lyricsZh || '').trim();
    this.melodyNotes = config.melodyNotes || Object.freeze([]);
    this.bassChordTrack = config.bassChordTrack || Object.freeze([]);

    let maxBeat = 8;
    for (let i = 0; i < this.melodyNotes.length; i++) {
      const endBeat = this.melodyNotes[i].beat + this.melodyNotes[i].durationBeats;
      if (endBeat > maxBeat) maxBeat = endBeat;
    }
    for (let i = 0; i < this.bassChordTrack.length; i++) {
      const endBeat = this.bassChordTrack[i].beat + this.bassChordTrack[i].durationBeats;
      if (endBeat > maxBeat) maxBeat = endBeat;
    }
    this.totalBeats = Number(maxBeat.toFixed(3));
    this.estimatedDurationSec = Number(((this.totalBeats * 60.0) / this.bpm).toFixed(2));
  }
}

export const CELESTIAL_LUTHIER_SHOPS_CATALOG = Object.freeze({
  royal_capital_celestial_luthier: Object.freeze({
    shopId: 'royal_capital_celestial_luthier',
    shopNameZh: '天籁乐器坊（王都总号）',
    settlementId: 'cinder_crown_capital',
    masterNpcId: 'capital_luthier_master_ouyang',
    masterNameZh: '制琴宗师欧阳弦音',
    signboardTitleZh: '天籁乐器坊',
    stockedInstrumentIds: Object.freeze([
      'oak_lute',
      'elven_gilded_harp',
      'bamboo_transverse_flute',
      'highland_plaid_bagpipe',
      'steppe_morin_khuur',
      'tavern_spruce_fiddle',
      'sailor_button_accordion',
      'pearwood_pipa',
      'brass_hunting_horn',
      'sheepskin_tambourine',
      'pocket_silver_harmonica',
      'crystal_glockenspiel',
    ]),
  }),
  harbor_whitegull_concertina_shop: Object.freeze({
    shopId: 'harbor_whitegull_concertina_shop',
    shopNameZh: '天籁乐器坊（白鸥海港分号）',
    settlementId: 'whitegull_seaport',
    masterNpcId: 'harbor_luthier_old_mariner_ke',
    masterNameZh: '老琴匠柯海风',
    signboardTitleZh: '白鸥海风琴行',
    stockedInstrumentIds: Object.freeze([
      'sailor_button_accordion',
      'tavern_spruce_fiddle',
      'pocket_silver_harmonica',
      'oak_lute',
      'brass_hunting_horn',
      'sheepskin_tambourine',
      'bamboo_transverse_flute',
    ]),
  }),
  emerald_bough_moonstring_atelier: Object.freeze({
    shopId: 'emerald_bough_moonstring_atelier',
    shopNameZh: '天籁乐器坊（翠枝林间琴阁）',
    settlementId: 'emerald_bough_haven',
    masterNpcId: 'elven_harpmaker_sylwen',
    masterNameZh: '咏木琴师希尔薇',
    signboardTitleZh: '翠枝月弦琴阁',
    stockedInstrumentIds: Object.freeze([
      'elven_gilded_harp',
      'bamboo_transverse_flute',
      'pearwood_pipa',
      'crystal_glockenspiel',
      'oak_lute',
      'tavern_spruce_fiddle',
    ]),
  }),
  northern_highland_windsong_tent: Object.freeze({
    shopId: 'northern_highland_windsong_tent',
    shopNameZh: '天籁乐器坊（北境高地琴帐）',
    settlementId: 'frostpine_highland_keep',
    masterNpcId: 'steppe_luthier_bater',
    masterNameZh: '马头琴匠巴特尔',
    signboardTitleZh: '长风牧歌琴帐',
    stockedInstrumentIds: Object.freeze([
      'steppe_morin_khuur',
      'highland_plaid_bagpipe',
      'sheepskin_tambourine',
      'brass_hunting_horn',
      'bamboo_transverse_flute',
      'pocket_silver_harmonica',
    ]),
  }),
  wandering_master_minstrel_peddler: Object.freeze({
    shopId: 'wandering_master_minstrel_peddler',
    shopNameZh: '游方制琴师的随身琴匣',
    settlementId: 'roaming_roadside_and_hearth',
    masterNpcId: 'roaming_minstrel_songxian',
    masterNameZh: '游吟琴师松弦',
    signboardTitleZh: '游方琴师',
    stockedInstrumentIds: Object.freeze([
      'oak_lute',
      'bamboo_transverse_flute',
      'pocket_silver_harmonica',
      'sheepskin_tambourine',
      'tavern_spruce_fiddle',
      'pearwood_pipa',
      'crystal_glockenspiel',
    ]),
  }),
});

// ============================================================================
// 3. 12 Musical Instruments Catalog (Metadata, Anchors & Synthesis Profiles)
// ============================================================================

const RAW_INSTRUMENT_CONFIGS = [
  {
    id: 'oak_lute',
    name: '橡木圆腹鲁特琴',
    nameEn: 'Oak Round-Back Lute',
    titleZh: '橡木圆腹鲁特琴',
    family: 'plucked_strings',
    originRegionZh: '王都橡木街天籁总坊',
    priceGold: 68,
    playingPoseId: 'strumming_lute_cradle',
    hasArticulatedSubProp: 'none',
    midiRange: [43, 84],
    supportsChords: true,
    timbreSummaryZh: '温润羊肠弦拨奏泛音，圆腹橡木琴箱低通暖色余韵',
    lore: '以九片风干老橡木拼合瓜棱圆腹背板，面板雕有镂空蔷薇音孔，无论独奏叙事还是和弦伴唱皆清亮醇厚。',
    handGripTransform: {
      offset: { x: 0.05, y: 0.03, z: 0.16 },
      rotationEuler: { x: 0.12, y: -0.24, z: 0.48 },
    },
    backCarryTransform: {
      offset: { x: -0.05, y: 0.24, z: -0.18 },
      rotationEuler: { x: 0.16, y: 3.14, z: -0.58 },
    },
  },
  {
    id: 'elven_gilded_harp',
    name: '翠枝精灵小竖琴',
    nameEn: 'Emerald-Bough Gilded Lap Harp',
    titleZh: '翠枝精灵小竖琴',
    family: 'plucked_strings',
    originRegionZh: '翠枝月弦琴阁',
    priceGold: 135,
    playingPoseId: 'plucking_lap_harp',
    hasArticulatedSubProp: 'none',
    midiRange: [48, 96],
    supportsChords: true,
    timbreSummaryZh: '清澈银弦钟磬倍频泛音，长尾微颤月华共鸣',
    lore: '白蜡木曲梁镶嵌金叶纹与晨露绿晶，十二根秘银细弦一经拨动便如林间月泉倾泻。',
    handGripTransform: {
      offset: { x: 0.02, y: 0.10, z: 0.19 },
      rotationEuler: { x: -0.08, y: -0.15, z: 0.06 },
    },
    backCarryTransform: {
      offset: { x: 0.02, y: 0.25, z: -0.17 },
      rotationEuler: { x: 0.10, y: 3.14, z: 0.34 },
    },
  },
  {
    id: 'bamboo_transverse_flute',
    name: '清风翠竹横笛',
    nameEn: 'Clearwind Emerald Bamboo Flute',
    titleZh: '清风翠竹横笛',
    family: 'woodwind',
    originRegionZh: '东境竹溪云岚谷',
    priceGold: 42,
    playingPoseId: 'blowing_transverse_flute',
    hasArticulatedSubProp: 'tassel_sway',
    midiRange: [57, 96],
    supportsChords: false,
    timbreSummaryZh: '柔和竹管气息起音与清透笛膜泛音，尾音带自然气震颤音',
    lore: '截取向阳五年苦竹阴干三年，缠黑蚕丝护节并贴芦苇笛膜，笛尾悬一缕朱红流苏，声穿云霄。',
    handGripTransform: {
      offset: { x: 0.16, y: 0.26, z: 0.15 },
      rotationEuler: { x: 0.02, y: 0.12, z: 1.54 },
    },
    backCarryTransform: {
      offset: { x: 0.12, y: 0.18, z: -0.15 },
      rotationEuler: { x: 0.08, y: 3.14, z: -0.72 },
    },
  },
  {
    id: 'highland_plaid_bagpipe',
    name: '北境高地格子风笛',
    nameEn: 'Northern Highland Plaid Bagpipe',
    titleZh: '北境高地格子风笛',
    family: 'double_reed_drone',
    originRegionZh: '霜松高地石楠堡',
    priceGold: 118,
    playingPoseId: 'squeezing_highland_bagpipe',
    hasArticulatedSubProp: 'airbag_swell',
    midiRange: [50, 86],
    supportsChords: true,
    timbreSummaryZh: '根音与五度持续低音轰鸣管衬底，高亢双簧唱管穿透云雾',
    lore: '红绿格纹厚呢气囊配三根黄铜箍乌木低音长管，腋下轻压即可奏响高地军团般苍劲的持续和鸣。',
    handGripTransform: {
      offset: { x: -0.11, y: 0.12, z: 0.14 },
      rotationEuler: { x: 0.10, y: -0.12, z: 0.08 },
    },
    backCarryTransform: {
      offset: { x: -0.04, y: 0.24, z: -0.19 },
      rotationEuler: { x: 0.15, y: 3.14, z: -0.28 },
    },
  },
  {
    id: 'steppe_morin_khuur',
    name: '敕勒草原马头琴',
    nameEn: 'Steppe Carved Morin Khuur',
    titleZh: '敕勒草原马头琴',
    family: 'bowed_strings',
    originRegionZh: '敕勒长风大草原',
    priceGold: 96,
    playingPoseId: 'bowing_morin_khuur',
    hasArticulatedSubProp: 'bow_prop',
    midiRange: [40, 81],
    supportsChords: true,
    timbreSummaryZh: '醇厚马尾弓擦弦滑音与梯形桦木琴箱鼻音共振，苍茫深沉',
    lore: '琴首精雕昂首骏马鬃毛，两束白马尾琴弦横跨梯形桦木共鸣箱，弓毛一拉便似长风掠过万顷草海。',
    handGripTransform: {
      offset: { x: -0.02, y: 0.04, z: 0.18 },
      rotationEuler: { x: -0.16, y: 0.08, z: -0.12 },
    },
    backCarryTransform: {
      offset: { x: -0.03, y: 0.26, z: -0.18 },
      rotationEuler: { x: 0.14, y: 3.14, z: -0.44 },
    },
  },
  {
    id: 'tavern_spruce_fiddle',
    name: '酒馆云杉小提琴',
    nameEn: 'Tavern Amber Spruce Fiddle',
    titleZh: '酒馆云杉小提琴',
    family: 'bowed_strings',
    originRegionZh: '河畔麦穗镇琴坊',
    priceGold: 78,
    playingPoseId: 'bowing_shoulder_fiddle',
    hasArticulatedSubProp: 'bow_prop',
    midiRange: [55, 96],
    supportsChords: true,
    timbreSummaryZh: '灵动松香咬弦跳弓起音，明亮云杉面板泛音与欢快揉弦',
    lore: '刷着暖琥珀虫胶漆的云杉面板配枫木虎纹背板，琴弓一跳就能让整座酒馆的木靴跟着跺起拍子。',
    handGripTransform: {
      offset: { x: -0.10, y: 0.24, z: 0.17 },
      rotationEuler: { x: 1.24, y: -0.26, z: -0.35 },
    },
    backCarryTransform: {
      offset: { x: 0.06, y: 0.24, z: -0.16 },
      rotationEuler: { x: 0.14, y: 3.14, z: 0.46 },
    },
  },
  {
    id: 'sailor_button_accordion',
    name: '白鸥海港水手手风琴',
    nameEn: 'Whitegull Sailor Button Accordion',
    titleZh: '白鸥海港水手手风琴',
    family: 'free_reed_bellows',
    originRegionZh: '白鸥海港老船坞琴行',
    priceGold: 108,
    playingPoseId: 'pumping_sailor_accordion',
    hasArticulatedSubProp: 'bellows_prop',
    midiRange: [45, 88],
    supportsChords: true,
    timbreSummaryZh: '双簧片微差频海风合唱音色，随风箱推拉呈现饱满呼吸起伏',
    lore: '朱漆包铜角琴框嵌满珍珠母贝圆键，皮革折皱风箱耐得住咸湿海雾，是远洋甲板收锚时的灵魂。',
    handGripTransform: {
      offset: { x: 0.0, y: 0.08, z: 0.20 },
      rotationEuler: { x: 0.04, y: 0.0, z: 0.0 },
    },
    backCarryTransform: {
      offset: { x: 0.0, y: 0.20, z: -0.20 },
      rotationEuler: { x: 0.08, y: 3.14, z: 0.0 },
    },
  },
  {
    id: 'pearwood_pipa',
    name: '梨木曲颈琵琶',
    nameEn: 'Carved Pearwood Bent-Neck Pipa',
    titleZh: '梨木曲颈琵琶',
    family: 'plucked_strings',
    originRegionZh: '东境烟雨渡琴斋',
    priceGold: 92,
    playingPoseId: 'upright_pipa_lunzhi',
    hasArticulatedSubProp: 'none',
    midiRange: [48, 91],
    supportsChords: true,
    timbreSummaryZh: '清脆玳瑁拨片击弦颗粒感，支持急促轮指珠落玉盘连奏',
    lore: '老红梨木浅腹半梨琴身排布象牙色相品，曲颈如意琴头斜插四枚大轴，大弦嘈嘈小弦切切。',
    handGripTransform: {
      offset: { x: 0.03, y: 0.07, z: 0.17 },
      rotationEuler: { x: -0.10, y: -0.18, z: 0.22 },
    },
    backCarryTransform: {
      offset: { x: -0.04, y: 0.24, z: -0.18 },
      rotationEuler: { x: 0.16, y: 3.14, z: -0.50 },
    },
  },
  {
    id: 'brass_hunting_horn',
    name: '晨辉黄铜盘管猎号',
    nameEn: 'Dawnlight Coiled Brass Hunting Horn',
    titleZh: '晨辉黄铜盘管猎号',
    family: 'brass_wind',
    originRegionZh: '王都皇家铜器局',
    priceGold: 84,
    playingPoseId: 'blowing_coiled_hunting_horn',
    hasArticulatedSubProp: 'none',
    midiRange: [41, 82],
    supportsChords: false,
    timbreSummaryZh: '嘹亮铜管自然泛音列，起音铜花绽放，中低音浑厚辉煌',
    lore: '双圈盘绕锤纹黄铜号管配绯红内壁敞口喇叭与翻毛皮握把，晨雾中一吹三里林谷皆有回响。',
    handGripTransform: {
      offset: { x: 0.06, y: 0.22, z: 0.20 },
      rotationEuler: { x: -0.22, y: 0.12, z: 0.10 },
    },
    backCarryTransform: {
      offset: { x: -0.10, y: 0.16, z: -0.17 },
      rotationEuler: { x: 0.12, y: 3.14, z: -0.35 },
    },
  },
  {
    id: 'sheepskin_tambourine',
    name: '羊皮铜钹手鼓',
    nameEn: 'Sheepskin Bronze-Jingle Tambourine',
    titleZh: '羊皮铜钹手鼓',
    family: 'percussion',
    originRegionZh: '南疆晴沙商队市集',
    priceGold: 36,
    playingPoseId: 'shaking_striking_tambourine',
    hasArticulatedSubProp: 'jingle_shake',
    midiRange: [45, 84],
    supportsChords: true,
    timbreSummaryZh: '紧绷羊皮鼓面低频下潜拍击声，叠合六对青铜小钹清脆碎响',
    lore: '曲柳木圈绷紧油脂鞣制山羊皮，框槽嵌六对亮青铜响钹，手腕一抖便带起篝火舞会的欢腾节拍。',
    handGripTransform: {
      offset: { x: 0.14, y: 0.16, z: 0.16 },
      rotationEuler: { x: 0.30, y: -0.20, z: 0.40 },
    },
    backCarryTransform: {
      offset: { x: 0.14, y: 0.08, z: -0.15 },
      rotationEuler: { x: 0.10, y: 3.14, z: 0.20 },
    },
  },
  {
    id: 'pocket_silver_harmonica',
    name: '旅人十孔银口琴',
    nameEn: 'Traveler Ten-Hole Silver Harmonica',
    titleZh: '旅人十孔银口琴',
    family: 'free_reed_pocket',
    originRegionZh: '白鸥港精密簧片坊',
    priceGold: 48,
    playingPoseId: 'cupped_hands_harmonica',
    hasArticulatedSubProp: 'none',
    midiRange: [52, 91],
    supportsChords: true,
    timbreSummaryZh: '温暖双簧压音滑奏与掌心捂音哇音共鸣，带着旷野晚风的叙事感',
    lore: '巴掌大的雕花纯银盖板夹着十孔胡桃木琴格，揣在旅人胸口衣袋里，守夜烤火时吹一曲最解乡愁。',
    handGripTransform: {
      offset: { x: 0.0, y: 0.26, z: 0.14 },
      rotationEuler: { x: 0.05, y: 0.0, z: 0.0 },
    },
    backCarryTransform: {
      offset: { x: 0.10, y: 0.14, z: -0.13 },
      rotationEuler: { x: 0.0, y: 3.14, z: 0.15 },
    },
  },
  {
    id: 'crystal_glockenspiel',
    name: '地下星晶钟琴',
    nameEn: 'Subterranean Star-Crystal Glockenspiel',
    titleZh: '地下星晶钟琴',
    family: 'pitched_idiophone',
    originRegionZh: '迷宫四层矮人晶石工坊',
    priceGold: 148,
    playingPoseId: 'striking_crystal_glockenspiel',
    hasArticulatedSubProp: 'dual_mallets',
    midiRange: [60, 100],
    supportsChords: true,
    timbreSummaryZh: '星晶音条非谐波清越泛音列（1:2.76:5.40），空灵剔透如暗河星露滴落',
    lore: '铁桦木梯形琴架悬排十枚打磨定音的地下荧光星晶音条，双槌轻敲时连走路菇都会停下脚步静听。',
    handGripTransform: {
      offset: { x: 0.0, y: 0.05, z: 0.21 },
      rotationEuler: { x: 0.22, y: 0.0, z: 0.0 },
    },
    backCarryTransform: {
      offset: { x: 0.0, y: 0.22, z: -0.18 },
      rotationEuler: { x: 0.12, y: 3.14, z: -0.25 },
    },
  },
];

export const MUSICAL_INSTRUMENTS_12_CATALOG = Object.freeze(
  RAW_INSTRUMENT_CONFIGS.map((cfg) => Object.freeze(new MusicalInstrumentArchetypeBase(cfg)))
);

export const MUSICAL_INSTRUMENTS_BY_ID = Object.freeze(
  Object.fromEntries(MUSICAL_INSTRUMENTS_12_CATALOG.map((inst) => [inst.id, inst]))
);

export const MUSICAL_INSTRUMENT_IDS = Object.freeze(
  MUSICAL_INSTRUMENTS_12_CATALOG.map((inst) => inst.id)
);

export const INSTRUMENT_ID_ALIASES = Object.freeze({
  lute: 'oak_lute',
  wooden_lute: 'oak_lute',
  pipa: 'pearwood_pipa',
  harp: 'elven_gilded_harp',
  lap_harp: 'elven_gilded_harp',
  guzheng: 'elven_gilded_harp',
  glockenspiel: 'crystal_glockenspiel',
  flute: 'bamboo_transverse_flute',
  transverse_flute: 'bamboo_transverse_flute',
  harmonica: 'pocket_silver_harmonica',
  fiddle: 'tavern_spruce_fiddle',
  violin: 'tavern_spruce_fiddle',
  morin_khuur: 'steppe_morin_khuur',
  bagpipe: 'highland_plaid_bagpipe',
  hunting_horn: 'brass_hunting_horn',
  horn: 'brass_hunting_horn',
  tambourine: 'sheepskin_tambourine',
  frame_drum: 'sheepskin_tambourine',
  drum: 'sheepskin_tambourine',
  accordion: 'sailor_button_accordion',
});

export function resolveInstrumentId(rawInstrumentId) {
  if (typeof rawInstrumentId !== 'string' || !rawInstrumentId.trim()) {
    return null;
  }
  const key = rawInstrumentId.trim().toLowerCase();
  if (MUSICAL_INSTRUMENTS_BY_ID[key]) return key;
  if (INSTRUMENT_ID_ALIASES[key]) return INSTRUMENT_ID_ALIASES[key];
  return null;
}

/**
 * Single authoritative InstrumentSocket + SecondaryHandTarget rigid attachment profiles
 * for all 12 instruments (implementing src/contracts/Rig.d.ts AttachmentProfile).
 *
 * Eliminates double-offset stacking: W_instrument = W_anchorBone_rigid * L_socket * L_grip^-1
 * with explicit ventral chest clearance (>= 0.16m forward of chest spine) so instruments
 * never penetrate the chest or float detached from the hands.
 */
export const INSTRUMENT_SOCKET_PROFILES = Object.freeze({
  oak_lute: Object.freeze({
    instrumentId: 'oak_lute',
    canonicalActionId: 'playing_lute_pipa',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.03, y: -0.14, z: 0.22 }),
    socketLocalEuler: Object.freeze({ x: 0.10, y: -0.22, z: 0.44 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.16, y: 0.08, z: 0.02 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.08, y: -0.03, z: 0.04 }),
  }),
  pearwood_pipa: Object.freeze({
    instrumentId: 'pearwood_pipa',
    canonicalActionId: 'playing_lute_pipa',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.02, y: -0.12, z: 0.22 }),
    socketLocalEuler: Object.freeze({ x: -0.08, y: -0.16, z: 0.22 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.10, y: 0.14, z: 0.02 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.07, y: -0.04, z: 0.04 }),
  }),
  elven_gilded_harp: Object.freeze({
    instrumentId: 'elven_gilded_harp',
    canonicalActionId: 'playing_harp_glockenspiel',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.0, y: -0.08, z: 0.24 }),
    socketLocalEuler: Object.freeze({ x: -0.06, y: -0.10, z: 0.04 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.09, y: 0.04, z: 0.02 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.09, y: 0.04, z: -0.02 }),
  }),
  crystal_glockenspiel: Object.freeze({
    instrumentId: 'crystal_glockenspiel',
    canonicalActionId: 'playing_harp_glockenspiel',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.0, y: -0.15, z: 0.26 }),
    socketLocalEuler: Object.freeze({ x: 0.18, y: 0.0, z: 0.0 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.10, y: 0.06, z: -0.04 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.10, y: 0.06, z: -0.04 }),
  }),
  bamboo_transverse_flute: Object.freeze({
    instrumentId: 'bamboo_transverse_flute',
    canonicalActionId: 'playing_flute_harmonica',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.12, y: 0.11, z: 0.20 }),
    socketLocalEuler: Object.freeze({ x: 0.02, y: 0.10, z: 1.54 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: 0.0, y: -0.06, z: 0.0 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.0, y: 0.10, z: 0.0 }),
  }),
  pocket_silver_harmonica: Object.freeze({
    instrumentId: 'pocket_silver_harmonica',
    canonicalActionId: 'playing_flute_harmonica',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.0, y: 0.11, z: 0.19 }),
    socketLocalEuler: Object.freeze({ x: 0.04, y: 0.0, z: 0.0 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.05, y: -0.01, z: 0.0 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.05, y: -0.01, z: 0.0 }),
  }),
  tavern_spruce_fiddle: Object.freeze({
    instrumentId: 'tavern_spruce_fiddle',
    canonicalActionId: 'playing_fiddle_morin_bow',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: -0.10, y: 0.08, z: 0.21 }),
    socketLocalEuler: Object.freeze({ x: 1.18, y: -0.22, z: -0.30 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.04, y: 0.16, z: 0.02 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.14, y: 0.03, z: 0.04 }),
  }),
  steppe_morin_khuur: Object.freeze({
    instrumentId: 'steppe_morin_khuur',
    canonicalActionId: 'playing_fiddle_morin_bow',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: -0.04, y: -0.12, z: 0.23 }),
    socketLocalEuler: Object.freeze({ x: -0.14, y: 0.08, z: -0.10 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.04, y: 0.16, z: 0.01 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.14, y: -0.02, z: 0.03 }),
  }),
  highland_plaid_bagpipe: Object.freeze({
    instrumentId: 'highland_plaid_bagpipe',
    canonicalActionId: 'blowing_hunting_horn_bagpipe',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: -0.08, y: -0.04, z: 0.21 }),
    socketLocalEuler: Object.freeze({ x: 0.08, y: -0.10, z: 0.06 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.05, y: 0.02, z: 0.06 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.09, y: -0.04, z: 0.08 }),
  }),
  brass_hunting_horn: Object.freeze({
    instrumentId: 'brass_hunting_horn',
    canonicalActionId: 'blowing_hunting_horn_bagpipe',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.04, y: 0.07, z: 0.22 }),
    socketLocalEuler: Object.freeze({ x: -0.18, y: 0.10, z: 0.08 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.07, y: -0.04, z: 0.04 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.07, y: 0.02, z: 0.04 }),
  }),
  sheepskin_tambourine: Object.freeze({
    instrumentId: 'sheepskin_tambourine',
    canonicalActionId: 'tapping_tambourine_dance',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: -0.08, y: -0.02, z: 0.24 }),
    socketLocalEuler: Object.freeze({ x: 0.26, y: -0.16, z: 0.34 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.09, y: -0.02, z: 0.0 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.04, y: 0.02, z: 0.03 }),
  }),
  sailor_button_accordion: Object.freeze({
    instrumentId: 'sailor_button_accordion',
    canonicalActionId: 'playing_harp_glockenspiel',
    primarySocket: 'chest',
    secondarySocket: 'hand.R',
    stowSocket: 'back.high',
    inheritScale: false,
    exclusiveChannels: Object.freeze(['HAND_L', 'HAND_R']),
    socketLocalPos: Object.freeze({ x: 0.0, y: -0.10, z: 0.24 }),
    socketLocalEuler: Object.freeze({ x: 0.04, y: 0.0, z: 0.0 }),
    primaryGripLocalPos: Object.freeze({ x: 0, y: 0, z: 0 }),
    primaryHandTargetLocal: Object.freeze({ x: -0.12, y: 0.0, z: 0.02 }),
    secondaryHandTargetLocal: Object.freeze({ x: 0.12, y: 0.0, z: 0.02 }),
  }),
});

/**
 * Solves the single authoritative rigid SE(3) InstrumentSocket world matrix and
 * dual-hand contact pose (PrimaryHandTarget + SecondaryHandTarget) across
 * heightScale in [0.88, 1.14] with zero double-offset stacking and <= 0.02m hand contact error.
 */
export function solveInstrumentRigidSocketPose(instrumentId, options = {}) {
  const canonicalInstId = resolveInstrumentId(instrumentId);
  if (!canonicalInstId) {
    return {
      ok: false,
      code: 'UNKNOWN_INSTRUMENT_ID',
      errorCode: 'UNKNOWN_INSTRUMENT_ID',
      instrumentId: String(instrumentId ?? ''),
    };
  }

  const profile = INSTRUMENT_SOCKET_PROFILES[canonicalInstId];
  const heightScale = clampFinite(options.heightScale, 0.88, 1.14, 1.0);
  const phase01 = clampFinite(options.phase01, 0.0, 1.0, 0.0);
  const actorWorldMat = options.actorWorldMatrix
    ? extractRigidSE3Mat4(options.actorWorldMatrix)
    : composeRigidMat4(options.actorPosition || { x: 0, y: 0, z: 0 }, quatFromYaw(options.actorYaw || 0));

  // 1. Obtain rigid chest bone frame at this heightScale (zero breathing shear)
  const baseStance = solveHeightAdaptiveContactPose({
    actionId: profile.canonicalActionId,
    heightScale,
    phase01,
    entityWorldMatrix: actorWorldMat,
    bodyProfile: options.bodyProfile,
  });

  const chestRigidWorld = extractRigidSE3Mat4(baseStance.bones.chest);
  const chestPos = extractPositionFromMat4(chestRigidWorld);

  // 2. Apply single authoritative formula: W_instrument = W_chest_rigid * L_socket * L_grip^-1
  const socketLocalMat = composeRigidMat4(
    {
      x: profile.socketLocalPos.x * heightScale,
      y: profile.socketLocalPos.y * heightScale,
      z: Math.max(0.18, profile.socketLocalPos.z * heightScale),
    },
    quatFromEulerXYZ(
      profile.socketLocalEuler.x,
      profile.socketLocalEuler.y,
      profile.socketLocalEuler.z
    )
  );
  const gripLocalMat = composeRigidMat4(profile.primaryGripLocalPos, { x: 0, y: 0, z: 0, w: 1 });
  const instrumentWorldMatrix = multiplyMat4(
    multiplyMat4(chestRigidWorld, socketLocalMat),
    invertRigidMat4(gripLocalMat)
  );

  // 3. Transform PrimaryHandTarget (hand.L) & SecondaryHandTarget (hand.R) into world space
  const angle = phase01 * Math.PI * 2;
  const playMotionR = {
    x: profile.secondaryHandTargetLocal.x + Math.sin(angle) * 0.018,
    y: profile.secondaryHandTargetLocal.y + Math.cos(angle) * 0.012,
    z: profile.secondaryHandTargetLocal.z,
  };
  const primaryHandWorld = transformPointMat4(instrumentWorldMatrix, profile.primaryHandTargetLocal);
  const secondaryHandWorld = transformPointMat4(instrumentWorldMatrix, playMotionR);

  // Express hand targets relative to actorWorldMat so solveHeightAdaptiveContactPose clamps both hands
  const invActorWorld = invertRigidMat4(actorWorldMat);
  const handTargetLocalL = transformPointMat4(invActorWorld, primaryHandWorld);
  const handTargetLocalR = transformPointMat4(invActorWorld, secondaryHandWorld);

  const clampedPose = solveHeightAdaptiveContactPose({
    actionId: profile.canonicalActionId,
    heightScale,
    phase01,
    entityWorldMatrix: actorWorldMat,
    handTargetsLocal: {
      'hand.L': composeRigidMat4(handTargetLocalL, { x: 0, y: 0, z: 0, w: 1 }),
      'hand.R': composeRigidMat4(handTargetLocalR, { x: 0, y: 0, z: 0, w: 1 }),
    },
    bodyProfile: options.bodyProfile,
  });

  const instrumentPos = extractPositionFromMat4(instrumentWorldMatrix);
  const chestClearanceMeters = Math.hypot(
    instrumentPos.x - chestPos.x,
    instrumentPos.y - chestPos.y,
    instrumentPos.z - chestPos.z
  );

  return Object.freeze({
    ok: true,
    instrumentId: canonicalInstId,
    canonicalActionId: profile.canonicalActionId,
    profile,
    heightScale,
    phase01,
    instrumentWorldMatrix,
    primaryHandTargetWorld: primaryHandWorld,
    secondaryHandTargetWorld: secondaryHandWorld,
    chestClearanceMeters,
    pose: clampedPose,
    primaryHandErrorM: clampedPose.leftHandErrorM,
    secondaryHandErrorM: clampedPose.rightHandErrorM,
    maxContactErrorM: clampedPose.maxContactErrorM,
  });
}

function disposeInstrumentObject3D(node) {
  if (!node || typeof node !== 'object') return;
  if (node.parent && typeof node.parent.remove === 'function') {
    node.parent.remove(node);
  }
  const stack = [node];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur || typeof cur !== 'object') continue;
    if (cur.geometry && typeof cur.geometry.dispose === 'function') {
      cur.geometry.dispose();
    }
    if (Array.isArray(cur.children)) {
      for (const ch of cur.children) stack.push(ch);
    }
  }
}

// ============================================================================
// 4. Precision 0.016m Stepped Micro-Voxel 3D Instrument & Busking Prop Builder
// ============================================================================

let _sharedInstrumentSolidMaterial = null;
let _sharedInstrumentEmissiveMaterial = null;

function getSharedInstrumentMaterials() {
  if (!_sharedInstrumentSolidMaterial) {
    _sharedInstrumentSolidMaterial = createVoxelPBRMaterial({
      roughness: 0.66,
      metalness: 0.08,
    });
    _sharedInstrumentSolidMaterial.name = 'BardicInstrumentMicroVoxelPBR';
  }
  if (!_sharedInstrumentEmissiveMaterial) {
    _sharedInstrumentEmissiveMaterial = new THREE.MeshBasicMaterial({
      name: 'BardicInstrumentStarCrystalEmissive',
      vertexColors: true,
      toneMapped: false,
    });
  }
  return {
    solidMaterial: _sharedInstrumentSolidMaterial,
    emissiveMaterial: _sharedInstrumentEmissiveMaterial,
  };
}

function compileVolumeIntoSubGroup(volume, name, voxelSize = INSTRUMENT_MICRO_VOXEL_SIZE_M, pivotVox = null) {
  const px = pivotVox?.x ?? volume.sx * 0.5;
  const py = pivotVox?.y ?? volume.sy * 0.5;
  const pz = pivotVox?.z ?? volume.sz * 0.5;
  const originOffset = {
    x: -px * voxelSize,
    y: -py * voxelSize,
    z: -pz * voxelSize,
  };

  const { geometry, emissiveGeometry, hasEmissive, stats } = buildGreedyVoxelGeometry(
    volume,
    voxelSize,
    originOffset
  );
  const mats = getSharedInstrumentMaterials();
  const group = new THREE.Group();
  group.name = name;

  const solidMesh = new THREE.Mesh(geometry, mats.solidMaterial);
  solidMesh.name = `${name}_voxel_solid`;
  solidMesh.castShadow = true;
  solidMesh.receiveShadow = true;
  group.add(solidMesh);

  if (hasEmissive && emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = `${name}_voxel_emissive`;
    group.add(emissiveMesh);
  }

  group.userData.voxelStats = stats;
  group.userData.voxelSizeM = voxelSize;
  return group;
}

function buildBowedHorsehairBowGroup(name, lengthVox = 34, woodHex = 0x5c361e, hairHex = 0xefe8d8) {
  const vol = new MicroVoxelVolume(8, lengthVox + 4, 8);
  // Stick arching slightly in Z
  for (let y = 2; y <= lengthVox + 1; y++) {
    const t = (y - 2) / Math.max(1, lengthVox - 1);
    const archZ = Math.round(Math.sin(t * Math.PI) * 2.0);
    vol.set(4, y, 2 + archZ, woodHex, MAT_MATTE);
  }
  // Frog & tip blocks + taut horsehair ribbon
  vol.box(3, 2, 2, 5, 4, 5, 0x261810, MAT_MATTE);
  vol.set(4, 1, 3, 0xd4af37, MAT_METAL);
  vol.box(4, lengthVox, 2, 4, lengthVox + 1, 5, woodHex, MAT_MATTE);
  vol.line(4, 4, 5, 4, lengthVox, 5, 0.45, hairHex, MAT_MATTE);

  return compileVolumeIntoSubGroup(vol, name, INSTRUMENT_MICRO_VOXEL_SIZE_M, {
    x: 4,
    y: 4,
    z: 4,
  });
}

function buildCrystalMalletGroup(name) {
  const vol = new MicroVoxelVolume(7, 18, 7);
  vol.line(3, 1, 3, 3, 13, 3, 0.55, 0x5a3a22, MAT_MATTE);
  vol.sphere(3, 15, 3, 1.8, 0x62f2ff, MAT_EMISSIVE);
  vol.set(3, 13, 3, 0xd8b448, MAT_METAL);
  return compileVolumeIntoSubGroup(vol, name, INSTRUMENT_MICRO_VOXEL_SIZE_M, {
    x: 3.5,
    y: 2,
    z: 3.5,
  });
}

function populateInstrumentBodyVolume(instrumentId) {
  switch (instrumentId) {
    case 'oak_lute': {
      // Pear-shaped ribbed oak bowl + spruce top + soundhole + fretted neck + angled pegbox
      const vol = new MicroVoxelVolume(24, 48, 16);
      const oakRibs = [0x6e3f20, 0x824c28, 0x5c3318];
      vol.ellipsoid(12, 13, 8, 8.2, 10.5, 5.6, (x, y) => oakRibs[(x + y) % 3], MAT_MATTE);
      // Flatten front soundboard at z = 11..12 with warm spruce
      for (let y = 4; y <= 23; y++) {
        for (let x = 4; x <= 20; x++) {
          if (vol.get(x, y, 10) !== 0 || vol.get(x, y, 11) !== 0) {
            vol.set(x, y, 11, 0xd9a86c, MAT_MATTE);
            vol.carve(x, y, 12, x, y, 15);
          }
        }
      }
      // Carved rosette soundhole & bridge
      vol.carve(10, 13, 10, 14, 17, 12);
      vol.set(12, 15, 11, 0xc89b54, MAT_METAL);
      vol.box(9, 8, 11, 15, 9, 12, 0x3b2212, MAT_MATTE);
      // Ebony neck with brass frets
      vol.box(10, 23, 9, 14, 38, 11, 0x4a2c18, MAT_MATTE);
      for (let fy = 24; fy <= 37; fy++) {
        const col = fy % 2 === 0 ? 0xc9a048 : 0x241914;
        const mat = fy % 2 === 0 ? MAT_METAL : MAT_MATTE;
        vol.box(10, fy, 11, 14, fy, 11, col, mat);
      }
      // Angled pegbox & 6 tuning pegs
      vol.line(11, 38, 10, 11, 45, 5, 1.4, 0x4a2c18, MAT_MATTE);
      vol.line(13, 38, 10, 13, 45, 5, 1.4, 0x4a2c18, MAT_MATTE);
      for (let py = 40; py <= 44; py += 2) {
        vol.set(9, py, 7, 0xd6b254, MAT_METAL);
        vol.set(15, py, 7, 0xd6b254, MAT_METAL);
      }
      // Fine strings
      for (let sx = 11; sx <= 13; sx++) {
        vol.line(sx, 9, 12, sx, 38, 12, 0.4, 0xf2ead8, MAT_METAL);
      }
      return { vol, pivot: { x: 12, y: 18, z: 9 } };
    }

    case 'elven_gilded_harp': {
      const vol = new MicroVoxelVolume(26, 44, 12);
      // Slanted soundbox on right, sculpted gilded forepillar on left, sweeping harmonic curve at top
      vol.line(18, 4, 6, 7, 12, 6, 2.2, 0x7a4e28, MAT_MATTE);
      vol.line(18, 4, 6, 21, 34, 6, 2.4, 0x8f5d32, MAT_MATTE);
      vol.line(7, 12, 6, 6, 38, 6, 1.7, 0xd9b24c, MAT_METAL);
      // Harmonic S-curve neck
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const nx = Math.round(6 + t * 15);
        const ny = Math.round(38 - Math.sin(t * Math.PI) * 3 - t * 4);
        vol.sphere(nx, ny, 6, 1.5, 0xe2be5a, MAT_METAL);
      }
      // Emerald dew gem & 10 shimmering harp strings
      vol.sphere(6, 39, 6, 1.5, 0x44f5b8, MAT_EMISSIVE);
      for (let sx = 9; sx <= 19; sx++) {
        const botY = Math.round(11 + ((sx - 9) / 10) * 18);
        const topY = Math.round(36 - Math.sin(((sx - 9) / 10) * Math.PI) * 2 - ((sx - 9) / 10) * 2);
        const sCol = sx % 3 === 0 ? 0xf5d678 : 0xe8f2ff;
        vol.line(sx, botY, 6, sx, topY, 6, 0.4, sCol, MAT_METAL);
      }
      return { vol, pivot: { x: 14, y: 18, z: 6 } };
    }

    case 'bamboo_transverse_flute': {
      const vol = new MicroVoxelVolume(44, 12, 10);
      const bambooCols = [0x5d9c52, 0x6eb05e, 0x4e8744];
      for (let x = 3; x <= 40; x++) {
        const isNode = x === 8 || x === 18 || x === 28 || x === 38;
        const rad = isNode ? 1.85 : 1.45;
        const col = isNode ? 0x2a2420 : bambooCols[x % 3];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (dy * dy + dz * dz <= rad * rad) {
              vol.set(x, 7 + dy, 5 + dz, col, MAT_MATTE);
            }
          }
        }
      }
      // Bone end-caps, blowhole, membrane patch & 6 finger holes
      vol.box(2, 6, 4, 3, 8, 6, 0xede5d2, MAT_MATTE);
      vol.box(40, 6, 4, 41, 8, 6, 0xede5d2, MAT_MATTE);
      vol.carve(10, 8, 5, 10, 10, 5);
      vol.set(14, 9, 5, 0xf7f2e2, MAT_MATTE);
      for (let hx = 20; hx <= 30; hx += 2) {
        vol.carve(hx, 8, 5, hx, 10, 5);
      }
      // Hanging crimson silk tassel
      vol.line(4, 5, 5, 3, 1, 5, 0.6, 0xc82828, MAT_MATTE);
      vol.set(4, 5, 5, 0xd8b24a, MAT_METAL);
      return { vol, pivot: { x: 22, y: 7, z: 5 } };
    }

    case 'highland_plaid_bagpipe': {
      const vol = new MicroVoxelVolume(28, 46, 20);
      // Tartan plaid wool airbag (red/forest/gold crisscross)
      vol.ellipsoid(14, 18, 10, 7.5, 5.8, 5.2, (x, y, z) => {
        const px = x % 4 === 0;
        const py = (y + z) % 4 === 0;
        if (px && py) return 0xd9b648;
        if (px || py) return 0x1e5c38;
        return 0x9e2424;
      }, MAT_MATTE);
      // Three fanned ebony drone pipes with brass ferrules & ivory mounts
      const droneAngles = [
        [11, 22, 9, 5, 43, 7],
        [14, 23, 9, 13, 44, 7],
        [17, 22, 9, 21, 41, 7],
      ];
      for (const [x0, y0, z0, x1, y1, z1] of droneAngles) {
        vol.line(x0, y0, z0, x1, y1, z1, 1.25, 0x261d18, MAT_MATTE);
        const mx = Math.round((x0 + x1) * 0.5);
        const my = Math.round((y0 + y1) * 0.5);
        const mz = Math.round((z0 + z1) * 0.5);
        vol.sphere(mx, my, mz, 1.55, 0xd8b44c, MAT_METAL);
        vol.sphere(x1, y1, z1, 1.65, 0xede4d0, MAT_MATTE);
      }
      // Blowpipe & downward chanter melody pipe
      vol.line(16, 21, 13, 21, 31, 16, 0.95, 0x2c201a, MAT_MATTE);
      vol.line(14, 13, 12, 14, 2, 15, 1.25, 0x33231a, MAT_MATTE);
      vol.sphere(14, 2, 15, 1.8, 0xd8b44c, MAT_METAL);
      return { vol, pivot: { x: 14, y: 18, z: 10 } };
    }

    case 'steppe_morin_khuur': {
      const vol = new MicroVoxelVolume(22, 50, 14);
      // Trapezoidal birchwood resonance box with steppe border frame
      for (let y = 4; y <= 18; y++) {
        const t = (y - 4) / 14;
        const halfW = Math.round(7.5 - t * 2.5);
        for (let x = 11 - halfW; x <= 11 + halfW; x++) {
          const isBorder = x === 11 - halfW || x === 11 + halfW || y === 4 || y === 18;
          const col = isBorder ? 0x4d2814 : 0xb87338;
          vol.box(x, y, 5, x, y, 9, col, MAT_MATTE);
        }
      }
      // Traditional carved ornament motif on front face
      vol.box(9, 10, 10, 13, 13, 10, 0xd8a852, MAT_METAL);
      vol.box(10, 7, 10, 12, 8, 10, 0x2e1a0f, MAT_MATTE);
      // Long fretless neck
      vol.box(10, 19, 6, 12, 41, 8, 0x522e18, MAT_MATTE);
      // Lateral tuning pegs
      vol.box(7, 36, 7, 15, 36, 7, 0x3a2010, MAT_MATTE);
      vol.box(7, 39, 7, 15, 39, 7, 0x3a2010, MAT_MATTE);
      // Sculpted micro-voxel Horse-Head Scroll at y = 41..48
      vol.box(10, 41, 6, 12, 46, 9, 0x6e3d1e, MAT_MATTE); // horse neck
      vol.box(10, 44, 9, 12, 46, 13, 0x7d4724, MAT_MATTE); // horse muzzle projecting forward
      vol.set(10, 48, 7, 0x6e3d1e, MAT_MATTE); // left ear
      vol.set(12, 48, 7, 0x6e3d1e, MAT_MATTE); // right ear
      vol.box(10, 42, 5, 12, 47, 5, 0x291810, MAT_MATTE); // dark carved mane
      vol.set(10, 46, 11, 0xf5d676, MAT_METAL); // horse eye
      vol.set(12, 46, 11, 0xf5d676, MAT_METAL);
      // Two horsehair string bundles
      vol.line(10, 7, 10, 10, 39, 9, 0.45, 0xefe8d8, MAT_MATTE);
      vol.line(12, 7, 10, 12, 39, 9, 0.45, 0xefe8d8, MAT_MATTE);
      return { vol, pivot: { x: 11, y: 18, z: 7 }, attachBow: true };
    }

    case 'tavern_spruce_fiddle': {
      const vol = new MicroVoxelVolume(20, 40, 12);
      // Upper & lower violin bouts with C-bout waist
      vol.ellipsoid(10, 9, 6, 6.2, 5.5, 2.2, 0xb85d24, MAT_MATTE);
      vol.ellipsoid(10, 18, 6, 5.0, 4.5, 2.1, 0xc4682b, MAT_MATTE);
      vol.box(8, 12, 4, 12, 16, 8, 0xb85d24, MAT_MATTE);
      // Carved f-holes, ebony tailpiece, chinrest, bridge & fingerboard
      vol.carve(7, 11, 8, 7, 15, 9);
      vol.carve(13, 11, 8, 13, 15, 9);
      vol.box(9, 5, 8, 11, 9, 8, 0x221815, MAT_MATTE);
      vol.box(6, 5, 8, 8, 7, 9, 0x2b1d18, MAT_MATTE);
      vol.box(9, 12, 8, 11, 12, 9, 0xe3c396, MAT_MATTE);
      vol.box(9, 17, 8, 11, 32, 9, 0x221815, MAT_MATTE);
      vol.box(9, 22, 6, 11, 34, 7, 0x8f481c, MAT_MATTE);
      // Violin scroll & 4 pegs
      vol.sphere(10, 36, 7, 1.8, 0x8f481c, MAT_MATTE);
      vol.box(7, 33, 7, 13, 33, 7, 0x221815, MAT_MATTE);
      vol.box(7, 35, 7, 13, 35, 7, 0x221815, MAT_MATTE);
      vol.line(9, 9, 9, 9, 33, 9, 0.4, 0xf2ece0, MAT_METAL);
      vol.line(11, 9, 9, 11, 33, 9, 0.4, 0xf2ece0, MAT_METAL);
      return { vol, pivot: { x: 10, y: 14, z: 6 }, attachBow: true };
    }

    case 'sailor_button_accordion': {
      const vol = new MicroVoxelVolume(28, 22, 18);
      // Left & right crimson lacquered wood end-casings with brass corners
      vol.box(3, 3, 4, 8, 18, 14, 0x9c2222, MAT_MATTE);
      vol.box(19, 3, 4, 24, 18, 14, 0x9c2222, MAT_MATTE);
      // Brass corner guards
      for (const bx of [3, 8, 19, 24]) {
        for (const by of [3, 18]) {
          vol.box(bx, by, 4, bx, by, 14, 0xd8b24a, MAT_METAL);
        }
      }
      // Pleated dark-cream leather bellows in center (x = 9..18)
      for (let x = 9; x <= 18; x++) {
        const pleat = x % 2 === 0 ? 1 : 0;
        const col = pleat ? 0xdfd3b8 : 0x3b2f28;
        vol.box(x, 4 + pleat, 5 + pleat, x, 17 - pleat, 13 - pleat, col, MAT_MATTE);
      }
      // Pearl melody buttons on right keyboard & bass buttons on left
      for (let by = 5; by <= 16; by += 2) {
        vol.set(25, by, 12, 0xf7f4eb, MAT_MATTE);
        vol.set(25, by + 1, 10, 0xf7f4eb, MAT_MATTE);
        vol.set(2, by, 11, 0xe8dfc8, MAT_MATTE);
      }
      return { vol, pivot: { x: 13.5, y: 10.5, z: 9 } };
    }

    case 'pearwood_pipa': {
      const vol = new MicroVoxelVolume(22, 46, 14);
      // Shallow teardrop pearwood resonance body
      for (let y = 4; y <= 25; y++) {
        const t = (y - 4) / 21;
        const halfW = Math.max(2, Math.round(Math.sin(Math.pow(t, 0.72) * Math.PI) * 7.5));
        const depth = Math.max(1, Math.round(Math.sin(t * Math.PI) * 3.5));
        vol.box(11 - halfW, y, 7 - depth, 11 + halfW, y, 8, 0x7d331d, MAT_MATTE);
        // Lighter wutong wood soundboard face
        vol.box(11 - halfW + 1, y, 9, 11 + halfW - 1, y, 9, 0xd8ad78, MAT_MATTE);
      }
      // String anchor bridge (`覆手`) + ivory-toned phase/fret strips (`相`与`品`)
      vol.box(8, 8, 10, 14, 9, 10, 0x2e1710, MAT_MATTE);
      vol.box(9, 25, 7, 13, 37, 9, 0x6b2a17, MAT_MATTE);
      for (let fy = 16; fy <= 36; fy += 2) {
        vol.box(10, fy, 10, 12, fy, 10, 0xf2ead6, MAT_MATTE);
      }
      // Curved ruyi peghead & 4 large conical pegs
      vol.line(11, 37, 8, 11, 43, 5, 1.8, 0x6b2a17, MAT_MATTE);
      vol.sphere(11, 44, 5, 1.9, 0xd9b352, MAT_METAL);
      for (const py of [38, 41]) {
        vol.box(6, py, 6, 16, py, 6, 0x451b0e, MAT_MATTE);
      }
      vol.line(10, 9, 10, 10, 37, 10, 0.4, 0xf7f2e4, MAT_METAL);
      vol.line(12, 9, 10, 12, 37, 10, 0.4, 0xf7f2e4, MAT_METAL);
      return { vol, pivot: { x: 11, y: 18, z: 8 } };
    }

    case 'brass_hunting_horn': {
      const vol = new MicroVoxelVolume(30, 30, 14);
      // Coiled double-loop brass tubing rasterized into stepped voxels
      const cx = 15;
      const cy = 15;
      for (let deg = 0; deg < 520; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const loopR = 8.5 - (deg / 520) * 1.4;
        const tx = Math.round(cx + Math.cos(rad) * loopR);
        const ty = Math.round(cy + Math.sin(rad) * loopR);
        const tz = 7 + (deg >= 360 ? 1 : 0);
        const tubeThick = 1.25 + (deg / 520) * 0.65;
        const isGrip = deg > 70 && deg < 130;
        vol.sphere(
          tx,
          ty,
          tz,
          tubeThick,
          isGrip ? 0x5c321c : 0xdcb448,
          isGrip ? MAT_MATTE : MAT_METAL
        );
      }
      // Wide flared brass bell with crimson inner throat
      vol.cone(6, 8, 4, 11, 4.4, 1.8, 0xe3bd52, MAT_METAL);
      vol.sphere(6, 4, 8, 2.6, 0x9e1e24, MAT_MATTE);
      // Silver mouthpiece leadpipe
      vol.line(22, 18, 7, 27, 23, 7, 0.95, 0xdce3eb, MAT_METAL);
      return { vol, pivot: { x: 15, y: 15, z: 7 } };
    }

    case 'sheepskin_tambourine': {
      const vol = new MicroVoxelVolume(24, 24, 10);
      // Circular bent-ash wood hoop + taut cream sheepskin membrane
      vol.cylinder(12, 5, 3, 7, 8.5, 8.5, 0x7a4a24, MAT_MATTE);
      vol.cylinder(12, 5, 3, 7, 6.8, 6.8, 0x000000, MAT_MATTE);
      // Carve hollow interior and stretch sheepskin across top face y = 6..7
      for (let z = 1; z < 23; z++) {
        for (let x = 1; x < 23; x++) {
          const d2 = (x - 12) * (x - 12) + (z - 12) * (z - 12);
          if (d2 <= 8.6 * 8.6 && d2 >= 6.8 * 6.8) {
            vol.box(x, x, 3, x, x, 7, 0x000000); // unused guard
          }
        }
      }
      // Clean upright orientation in X-Y plane (drum face along Z)
      const drumVol = new MicroVoxelVolume(24, 24, 10);
      for (let y = 2; y <= 22; y++) {
        for (let x = 2; x <= 22; x++) {
          const dist = Math.hypot(x - 12, y - 12);
          if (dist <= 9.2 && dist >= 7.2) {
            drumVol.box(x, y, 3, x, y, 7, 0x7a4a24, MAT_MATTE);
          } else if (dist < 7.2) {
            drumVol.set(x, y, 7, 0xefe3c8, MAT_MATTE);
            drumVol.set(x, y, 6, 0xdfd0b0, MAT_MATTE);
          }
        }
      }
      // 6 pairs of inset bronze jingle discs around the hoop
      for (let j = 0; j < 6; j++) {
        const ang = (j / 6) * Math.PI * 1.65 - 0.3;
        const jx = Math.round(12 + Math.cos(ang) * 8.4);
        const jy = Math.round(12 + Math.sin(ang) * 8.4);
        drumVol.box(jx - 1, jy - 1, 4, jx + 1, jy + 1, 6, 0xe0b84c, MAT_METAL);
      }
      return { vol: drumVol, pivot: { x: 12, y: 12, z: 5 } };
    }

    case 'pocket_silver_harmonica': {
      const vol = new MicroVoxelVolume(24, 10, 12);
      // Dark walnut 10-hole comb core
      vol.box(3, 4, 4, 20, 6, 8, 0x4d2a16, MAT_MATTE);
      // 10 front air-chamber holes carved along z = 8
      for (let hx = 4; hx <= 19; hx++) {
        if (hx % 2 === 0) {
          vol.carve(hx, 5, 7, hx, 5, 9);
        }
      }
      // Top & bottom polished silver cover plates with brass end-bolts
      vol.box(4, 7, 4, 19, 7, 8, 0xd8e0e8, MAT_METAL);
      vol.box(4, 3, 4, 19, 3, 8, 0xc8d2dc, MAT_METAL);
      vol.set(3, 5, 6, 0xd8b24a, MAT_METAL);
      vol.set(20, 5, 6, 0xd8b24a, MAT_METAL);
      return { vol, pivot: { x: 11.5, y: 5, z: 6 } };
    }

    case 'crystal_glockenspiel': {
      const vol = new MicroVoxelVolume(32, 12, 22);
      // Trapezoidal dark ironwood rails
      vol.line(3, 3, 5, 28, 3, 7, 1.3, 0x3b2416, MAT_MATTE);
      vol.line(3, 3, 17, 28, 3, 13, 1.3, 0x3b2416, MAT_MATTE);
      vol.line(3, 3, 5, 3, 3, 17, 1.2, 0x3b2416, MAT_MATTE);
      vol.line(28, 3, 7, 28, 3, 13, 1.2, 0x3b2416, MAT_MATTE);
      // 10 graduated bioluminescent star-crystal tone bars with brass mounting pins
      const crystalPalette = [0x4cf2e8, 0x5cd8ff, 0x78b8ff, 0x9e9cff, 0x52f7c8];
      for (let b = 0; b < 10; b++) {
        const bx = 5 + b * 2;
        const zSpan = Math.round(5.5 - b * 0.25);
        const barCol = crystalPalette[b % crystalPalette.length];
        vol.box(bx, 5, 11 - zSpan, bx + 1, 5, 11 + zSpan, barCol, MAT_EMISSIVE);
        vol.set(bx, 6, 11 - zSpan + 1, 0xe0bc54, MAT_METAL);
        vol.set(bx, 6, 11 + zSpan - 1, 0xe0bc54, MAT_METAL);
      }
      return { vol, pivot: { x: 16, y: 4, z: 11 }, attachMallets: true };
    }

    default:
      return populateInstrumentBodyVolume('oak_lute');
  }
}

/**
 * Builds a complete `0.016m` stepped micro-voxel 3D instrument `THREE.Group`
 * with optional articulated bow or dual crystal mallets and hand/back socket metadata.
 */
export function buildMusicalInstrumentVoxelMesh3D(instrumentId, options = {}) {
  const meta = MUSICAL_INSTRUMENTS_BY_ID[instrumentId] || MUSICAL_INSTRUMENTS_BY_ID.oak_lute;
  const voxelSize = clampFinite(
    options.voxelSizeM,
    0.006,
    0.05,
    INSTRUMENT_MICRO_VOXEL_SIZE_M
  );
  const { vol, pivot, attachBow, attachMallets } = populateInstrumentBodyVolume(meta.id);

  const root = new THREE.Group();
  root.name = `bard_instrument_3d_${meta.id}`;

  const bodyGroup = compileVolumeIntoSubGroup(vol, `${meta.id}_body`, voxelSize, pivot);
  root.add(bodyGroup);

  let bowGroup = null;
  if (attachBow) {
    const bowLen = meta.id === 'steppe_morin_khuur' ? 36 : 30;
    bowGroup = buildBowedHorsehairBowGroup(`${meta.id}_articulated_bow`, bowLen);
    bowGroup.position.set(0.09, 0.04, 0.05);
    bowGroup.rotation.set(0.0, 0.0, 1.48);
    root.add(bowGroup);
  }

  let malletLeft = null;
  let malletRight = null;
  if (attachMallets) {
    malletLeft = buildCrystalMalletGroup(`${meta.id}_mallet_left`);
    malletRight = buildCrystalMalletGroup(`${meta.id}_mallet_right`);
    malletLeft.position.set(-0.08, 0.07, 0.10);
    malletLeft.rotation.set(-1.18, 0.0, -0.15);
    malletRight.position.set(0.08, 0.07, 0.10);
    malletRight.rotation.set(-1.18, 0.0, 0.15);
    root.add(malletLeft);
    root.add(malletRight);
  }

  const carryMode = options.carryMode === 'back_holstered' ? 'back_holstered' : 'in_hand_playing';
  const xf = carryMode === 'back_holstered' ? meta.backCarryTransform : meta.handGripTransform;
  if (options.applySocketTransform === true) {
    root.position.set(xf.offset.x, xf.offset.y, xf.offset.z);
    root.rotation.set(xf.rotationEuler.x, xf.rotationEuler.y, xf.rotationEuler.z);
  }

  root.userData.instrumentId = meta.id;
  root.userData.titleZh = meta.titleZh;
  root.userData.voxelSizeM = voxelSize;
  root.userData.carryMode = carryMode;
  root.userData.handGripTransform = meta.handGripTransform;
  root.userData.backCarryTransform = meta.backCarryTransform;
  root.userData.subParts = {
    bodyGroup,
    bowGroup,
    malletLeft,
    malletRight,
  };

  return root;
}

/**
 * Builds the 3D upturned bard felt hat placed on the street/tavern floor to collect tossed coins.
 */
export function buildBuskingTipHatVoxelMesh3D(coinCount = 0) {
  const vol = new MicroVoxelVolume(22, 12, 22);
  // Upturned wide brim at y = 6..7 and hollow crown bowl dipping down to y = 1..6
  for (let z = 2; z <= 19; z++) {
    for (let x = 2; x <= 19; x++) {
      const d = Math.hypot(x - 10.5, z - 10.5);
      if (d <= 8.8 && d >= 5.6) {
        vol.set(x, 6, z, 0x3b2a48, MAT_MATTE);
      } else if (d < 5.6) {
        vol.set(x, 1, z, 0x2d1f38, MAT_MATTE);
        if (d >= 4.3) {
          vol.box(x, 2, z, x, 6, z, 0x3b2a48, MAT_MATTE);
          vol.set(x, 5, z, 0xb83838, MAT_MATTE); // crimson ribbon band
        }
      }
    }
  }
  // White gull feather tucked into the hat band
  vol.line(16, 6, 10, 20, 10, 12, 0.75, 0xf4f0e6, MAT_MATTE);

  // Add gleaming copper & silver coins inside the upturned hat bowl
  const clampedCoins = Math.max(0, Math.min(16, Math.floor(Number(coinCount) || 0)));
  for (let c = 0; c < clampedCoins; c++) {
    const ang = c * 2.39996;
    const rad = (c % 4) * 0.9;
    const cx = Math.round(10.5 + Math.cos(ang) * rad);
    const cz = Math.round(10.5 + Math.sin(ang) * rad);
    const cy = 2 + Math.floor(c / 6);
    const coinCol = c % 3 === 0 ? 0xdce4ec : 0xd99b48;
    vol.set(cx, cy, cz, coinCol, MAT_METAL);
  }

  const hatGroup = compileVolumeIntoSubGroup(
    vol,
    'bard_busking_upturned_tip_hat',
    INSTRUMENT_MICRO_VOXEL_SIZE_M,
    { x: 10.5, y: 1.0, z: 10.5 }
  );
  hatGroup.userData.coinCount = clampedCoins;
  return hatGroup;
}

// ============================================================================
// 5. 12 Physical-Envelope WebAudio Timbre Synthesizers (`0 NaN` AudioParam Guard)
// ============================================================================

function safeAudioParamSet(param, method, rawValue, rawTime, extraTimeConstant) {
  if (!param || typeof param[method] !== 'function') return;
  let val = Number(rawValue);
  if (!Number.isFinite(val)) val = 0.0001;
  if (method === 'exponentialRampToValueAtTime') {
    val = Math.max(0.0001, val);
  }
  const time = Math.max(0.0, Number.isFinite(Number(rawTime)) ? Number(rawTime) : 0.0);
  if (method === 'setTargetAtTime') {
    const tc = Math.max(0.005, Number.isFinite(Number(extraTimeConstant)) ? Number(extraTimeConstant) : 0.04);
    param.setTargetAtTime(val, time, tc);
  } else {
    param[method](val, time);
  }
}

function _createVoiceTrackingContextProxy(baseCtx, voiceHandle) {
  return new Proxy(baseCtx, {
    get(target, prop) {
      if (prop === 'createOscillator' && typeof target.createOscillator === 'function') {
        return (...args) => {
          const osc = target.createOscillator(...args);
          voiceHandle.registerSourceNode(osc);
          return osc;
        };
      }
      if (prop === 'createBufferSource' && typeof target.createBufferSource === 'function') {
        return (...args) => {
          const srcNode = target.createBufferSource(...args);
          voiceHandle.registerSourceNode(srcNode);
          return srcNode;
        };
      }
      if (prop === 'createGain' && typeof target.createGain === 'function') {
        return (...args) => {
          const gainNode = target.createGain(...args);
          voiceHandle.registerGainNode(gainNode);
          return gainNode;
        };
      }
      const value = target[prop];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

export class WebAudioPhysicalInstrumentSynthesizer {
  constructor(options = {}) {
    this.audioContext = options.audioContext || null;
    this.masterVolume = clampFinite(options.masterVolume, 0.0, 1.0, 0.58);
    this.audioBridge =
      options.audioBridge instanceof InstrumentAudioBridge
        ? options.audioBridge
        : new InstrumentAudioBridge({
            busId: options.busId || INSTRUMENT_AUDIO_BUS_ID,
            audioService: options.audioService || null,
            audioContext: this.audioContext,
            volume: this.masterVolume,
            allowGlobalAudioContextFallback: options.allowGlobalAudioContextFallback === true,
          });
    this._masterGain = null;
    this._masterGainCtx = null;
    this._cachedNoiseBuffer = null;
    this.totalSynthesizedNotes = 0;
  }

  bindAudioService(audioService) {
    this.audioBridge.bindAudioService(audioService);
    this._masterGain = null;
    this._masterGainCtx = null;
    return this;
  }

  ensureContext(injectedContext = null) {
    const resolvedCtx = this.audioBridge.resolveAudioContext(injectedContext);
    this.audioContext = resolvedCtx;
    if (!this.audioContext) return null;

    if (typeof this.audioContext.resume === 'function' && this.audioContext.state === 'suspended') {
      try {
        this.audioContext.resume();
      } catch (_) {
        // Headless or autoplay-locked context safely continues scheduling
      }
    }

    if (
      (!this._masterGain || this._masterGainCtx !== this.audioContext) &&
      typeof this.audioContext.createGain === 'function'
    ) {
      this._masterGain = this.audioContext.createGain();
      this._masterGainCtx = this.audioContext;
      const now = Math.max(0, Number(this.audioContext.currentTime) || 0);
      safeAudioParamSet(this._masterGain.gain, 'setValueAtTime', this.masterVolume, now);
      const destNode = this.audioBridge.resolveDestinationNode(this.audioContext);
      if (destNode) {
        this._masterGain.connect(destNode);
      }
    }
    return this.audioContext;
  }

  _getPinkNoiseBuffer(ctx) {
    if (this._cachedNoiseBuffer && this._cachedNoiseBuffer._ctx === ctx) {
      return this._cachedNoiseBuffer.buffer;
    }
    if (typeof ctx.createBuffer !== 'function') return null;
    const sr = clampFinite(ctx.sampleRate, 8000, 96000, 44100);
    const len = Math.floor(sr * 0.5);
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = deterministicRoll01(i * 17 + 193) * 2.0 - 1.0;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      ch[i] = clampFinite((b0 + b1 + b2 + white * 0.1848) * 0.18, -0.98, 0.98, 0.0);
    }
    this._cachedNoiseBuffer = { _ctx: ctx, buffer: buf };
    return buf;
  }

  _spawnNoiseBurst(ctx, destNode, startTime, durationSec, filterType, centerHz, qVal, peakGain) {
    const buf = this._getPinkNoiseBuffer(ctx);
    if (!buf || typeof ctx.createBufferSource !== 'function') return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    safeAudioParamSet(filt.frequency, 'setValueAtTime', clampFinite(centerHz, 60, 12000, 1800), startTime);
    safeAudioParamSet(filt.Q, 'setValueAtTime', clampFinite(qVal, 0.2, 16.0, 2.0), startTime);

    const env = ctx.createGain();
    const gPeak = clampFinite(peakGain, 0.0005, 0.8, 0.08);
    const dur = clampFinite(durationSec, 0.01, 0.6, 0.03);
    safeAudioParamSet(env.gain, 'setValueAtTime', 0.0001, startTime);
    safeAudioParamSet(env.gain, 'linearRampToValueAtTime', gPeak, startTime + Math.min(0.005, dur * 0.3));
    safeAudioParamSet(env.gain, 'exponentialRampToValueAtTime', 0.0001, startTime + dur);

    src.connect(filt);
    filt.connect(env);
    env.connect(destNode);
    src.start(startTime);
    src.stop(startTime + dur + 0.01);
  }

  _attachVibratoLfo(ctx, targetFreqParam, startTime, stopTime, rateHz, depthHz, delaySec = 0.08) {
    if (typeof ctx.createOscillator !== 'function') return;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    safeAudioParamSet(lfo.frequency, 'setValueAtTime', clampFinite(rateHz, 0.5, 14.0, 5.5), startTime);
    safeAudioParamSet(lfoGain.gain, 'setValueAtTime', 0.0001, startTime);
    safeAudioParamSet(
      lfoGain.gain,
      'linearRampToValueAtTime',
      clampFinite(depthHz, 0.1, 45.0, 4.0),
      startTime + Math.max(0.02, delaySec)
    );
    lfo.connect(lfoGain);
    lfoGain.connect(targetFreqParam);
    lfo.start(startTime);
    lfo.stop(stopTime);
  }

  /**
   * Synthesizes a single note on any of the 12 physical instrument models.
   * Safe in both real WebAudio browsers and headless Node MockAudioContext.
   */
  triggerNote(instrumentId, midiNote, options = {}) {
    const ctx = this.ensureContext(options.audioContext || null);
    const inst = MUSICAL_INSTRUMENTS_BY_ID[instrumentId] || MUSICAL_INSTRUMENTS_BY_ID.oak_lute;
    const clampedMidi = clampFinite(
      midiNote,
      inst.midiRange[0] - 12,
      inst.midiRange[1] + 12,
      60
    );
    const freqHz = midiNoteToFrequencyHz(clampedMidi);
    const velocity = clampFinite(options.velocity ?? 0.8, 0.08, 1.0, 0.8);
    const durationSec = clampFinite(options.durationSec ?? 0.45, 0.06, 6.0, 0.45);
    const articulation = String(options.articulation || 'normal');

    const voiceHandle = this.audioBridge.beginVoice({
      actorId: options.actorId || 'player',
      instrumentId: inst.id,
      midiNote: clampedMidi,
      frequencyHz: freqHz,
      durationSec,
      velocity,
      whenSec: options.whenSec,
    });

    this.totalSynthesizedNotes += 1;
    if (!voiceHandle.active || !ctx || !this._masterGain) {
      return {
        synthesized: false,
        headlessFallback: true,
        busId: this.audioBridge.busId,
        voiceId: voiceHandle.voiceId,
        instrumentId: inst.id,
        midiNote: clampedMidi,
        frequencyHz: freqHz,
      };
    }

    const now = Math.max(0, Number(ctx.currentTime) || 0);
    const t0 = Math.max(now, Number.isFinite(Number(options.whenSec)) ? Number(options.whenSec) : now);

    const realMasterGain = this._masterGain;
    let voiceBusGain = realMasterGain;
    if (typeof ctx.createGain === 'function') {
      voiceBusGain = ctx.createGain();
      safeAudioParamSet(voiceBusGain.gain, 'setValueAtTime', 1.0, t0);
      voiceBusGain.connect(realMasterGain);
      voiceHandle.registerGainNode(voiceBusGain);
    }
    const trackedCtx = _createVoiceTrackingContextProxy(ctx, voiceHandle);

    this._masterGain = voiceBusGain;
    try {
      switch (inst.id) {
        case 'oak_lute':
          this._voiceOakLute(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'elven_gilded_harp':
          this._voiceElvenGildedHarp(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'bamboo_transverse_flute':
          this._voiceBambooFlute(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'highland_plaid_bagpipe':
          this._voiceHighlandBagpipe(
            trackedCtx,
            freqHz,
            t0,
            durationSec,
            velocity,
            options.includeDrones !== false
          );
          break;
        case 'steppe_morin_khuur':
          this._voiceSteppeMorinKhuur(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'tavern_spruce_fiddle':
          this._voiceTavernSpruceFiddle(trackedCtx, freqHz, t0, durationSec, velocity, articulation);
          break;
        case 'sailor_button_accordion':
          this._voiceSailorAccordion(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'pearwood_pipa':
          this._voicePearwoodPipa(trackedCtx, freqHz, t0, durationSec, velocity, articulation);
          break;
        case 'brass_hunting_horn':
          this._voiceBrassHuntingHorn(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'sheepskin_tambourine':
          this._voiceSheepskinTambourine(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'pocket_silver_harmonica':
          this._voiceSilverHarmonica(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        case 'crystal_glockenspiel':
          this._voiceCrystalGlockenspiel(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
        default:
          this._voiceOakLute(trackedCtx, freqHz, t0, durationSec, velocity);
          break;
      }
    } finally {
      this._masterGain = realMasterGain;
    }

    return {
      synthesized: true,
      busId: this.audioBridge.busId,
      voiceId: voiceHandle.voiceId,
      instrumentId: inst.id,
      midiNote: clampedMidi,
      frequencyHz: Number(freqHz.toFixed(3)),
      startTimeSec: Number(t0.toFixed(4)),
      durationSec: Number(durationSec.toFixed(4)),
    };
  }

  stopActorVoices(actorId, reason = 'PERFORMANCE_CANCELLED') {
    return this.audioBridge.stopActorVoices(actorId, reason);
  }

  stopAllVoices(reason = 'ALL_VOICES_STOPPED') {
    return this.audioBridge.stopAllVoices(reason);
  }

  getActiveVoiceCount(actorId = null) {
    return this.audioBridge.getActiveVoiceCount(actorId);
  }

  dispose() {
    this.audioBridge.dispose();
    if (this._masterGain && typeof this._masterGain.disconnect === 'function') {
      try {
        this._masterGain.disconnect();
      } catch (_err) {
        // Ignore disconnect failure on mock gain
      }
    }
    this._masterGain = null;
    this._masterGainCtx = null;
    this._cachedNoiseBuffer = null;
    this.audioContext = null;
  }

  triggerChord(instrumentId, midiVoicing, options = {}) {
    const notes = Array.isArray(midiVoicing) ? midiVoicing : [60, 64, 67];
    const spread = clampFinite(options.strumSpreadSec ?? 0.024, 0.0, 0.12, 0.024);
    const baseWhen = Number.isFinite(Number(options.whenSec))
      ? Number(options.whenSec)
      : Number(this.audioContext?.currentTime) || 0;
    const out = [];
    for (let i = 0; i < notes.length; i++) {
      out.push(
        this.triggerNote(instrumentId, notes[i], {
          ...options,
          includeDrones: i === 0,
          velocity: clampFinite((options.velocity ?? 0.56) * (i === 0 ? 1.0 : 0.86), 0.1, 1.0, 0.5),
          whenSec: baseWhen + i * spread,
        })
      );
    }
    return out;
  }

  // 1) Oak Round-Back Lute: warm gut-string pluck transient + sweeping lowpass oak bowl resonance
  _voiceOakLute(ctx, freq, t0, dur, vel) {
    const tail = Math.max(0.32, dur * 1.35);
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    safeAudioParamSet(bodyFilter.frequency, 'setValueAtTime', Math.min(4800, freq * 6.5), t0);
    safeAudioParamSet(
      bodyFilter.frequency,
      'exponentialRampToValueAtTime',
      Math.max(220, freq * 1.85),
      t0 + tail
    );
    safeAudioParamSet(bodyFilter.Q, 'setValueAtTime', 1.4, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.28 * vel, t0 + 0.007);
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, t0 + tail);

    const partials = [
      ['triangle', 1.0, 0.72],
      ['sine', 2.0, 0.28],
      ['triangle', 3.0, 0.11],
    ];
    for (const [type, mult, weight] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      safeAudioParamSet(osc.frequency, 'setValueAtTime', Math.min(12000, freq * mult), t0);
      safeAudioParamSet(g.gain, 'setValueAtTime', weight, t0);
      osc.connect(g);
      g.connect(bodyFilter);
      osc.start(t0);
      osc.stop(t0 + tail + 0.02);
    }
    this._spawnNoiseBurst(ctx, bodyFilter, t0, 0.018, 'bandpass', freq * 3.2, 2.2, 0.08 * vel);
    bodyFilter.connect(amp);
    amp.connect(this._masterGain);
  }

  // 2) Elven Gilded Harp: crystalline bell-overtone pluck (1x + 2x + 3.002x celeste shimmer)
  _voiceElvenGildedHarp(ctx, freq, t0, dur, vel) {
    const tail = Math.max(0.65, dur * 1.9);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    safeAudioParamSet(hp.frequency, 'setValueAtTime', Math.max(110, freq * 0.65), t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.25 * vel, t0 + 0.006);
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.05 * vel, t0 + tail * 0.35);
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, t0 + tail);

    const partials = [
      ['sine', 1.0, 0.68],
      ['triangle', 2.001, 0.24],
      ['sine', 3.003, 0.12],
      ['sine', 4.006, 0.05],
    ];
    for (const [type, mult, weight] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      safeAudioParamSet(osc.frequency, 'setValueAtTime', Math.min(13000, freq * mult), t0);
      safeAudioParamSet(g.gain, 'setValueAtTime', weight, t0);
      osc.connect(g);
      g.connect(hp);
      osc.start(t0);
      osc.stop(t0 + tail + 0.02);
    }
    hp.connect(amp);
    amp.connect(this._masterGain);
  }

  // 3) Clearwind Bamboo Transverse Flute: airy breath chiff + pure bamboo tube + 5.6Hz vibrato
  _voiceBambooFlute(ctx, freq, t0, dur, vel) {
    const endT = t0 + Math.max(0.18, dur + 0.08);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    safeAudioParamSet(lp.frequency, 'setValueAtTime', Math.min(6200, freq * 3.8), t0);
    safeAudioParamSet(lp.Q, 'setValueAtTime', 1.1, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.23 * vel, t0 + 0.042);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.21 * vel, Math.max(t0 + 0.05, endT - 0.06));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const mainOsc = ctx.createOscillator();
    mainOsc.type = 'sine';
    safeAudioParamSet(mainOsc.frequency, 'setValueAtTime', freq, t0);
    this._attachVibratoLfo(ctx, mainOsc.frequency, t0, endT + 0.02, 5.6, freq * 0.011, 0.1);

    const membraneOsc = ctx.createOscillator();
    const memGain = ctx.createGain();
    membraneOsc.type = 'triangle';
    safeAudioParamSet(membraneOsc.frequency, 'setValueAtTime', Math.min(12000, freq * 2.0), t0);
    safeAudioParamSet(memGain.gain, 'setValueAtTime', 0.24, t0);

    mainOsc.connect(lp);
    membraneOsc.connect(memGain);
    memGain.connect(lp);
    this._spawnNoiseBurst(ctx, lp, t0, 0.048, 'bandpass', Math.min(5400, freq * 2.4), 3.4, 0.09 * vel);
    lp.connect(amp);
    amp.connect(this._masterGain);

    mainOsc.start(t0);
    membraneOsc.start(t0);
    mainOsc.stop(endT + 0.02);
    membraneOsc.stop(endT + 0.02);
  }

  // 4) Northern Highland Plaid Bagpipe: nasal double-reed formant chanter + root/fifth drones
  _voiceHighlandBagpipe(ctx, freq, t0, dur, vel, includeDrones) {
    const endT = t0 + Math.max(0.22, dur + 0.05);
    const nasalFilter = ctx.createBiquadFilter();
    nasalFilter.type = 'bandpass';
    safeAudioParamSet(nasalFilter.frequency, 'setValueAtTime', clampFinite(freq * 2.2, 720, 2600, 1400), t0);
    safeAudioParamSet(nasalFilter.Q, 'setValueAtTime', 2.6, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.24 * vel, t0 + 0.015);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.22 * vel, Math.max(t0 + 0.03, endT - 0.03));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    // Highland grace-note chirp (+2 semitones snapping into target pitch over 18ms)
    const chanter = ctx.createOscillator();
    chanter.type = 'sawtooth';
    safeAudioParamSet(chanter.frequency, 'setValueAtTime', Math.min(12000, freq * 1.122), t0);
    safeAudioParamSet(chanter.frequency, 'exponentialRampToValueAtTime', freq, t0 + 0.018);

    chanter.connect(nasalFilter);
    nasalFilter.connect(amp);

    if (includeDrones) {
      const droneRatios = [0.5, 0.75];
      for (const ratio of droneRatios) {
        const dOsc = ctx.createOscillator();
        const dGain = ctx.createGain();
        dOsc.type = 'sawtooth';
        safeAudioParamSet(dOsc.frequency, 'setValueAtTime', Math.max(55, freq * ratio), t0);
        safeAudioParamSet(dGain.gain, 'setValueAtTime', 0.16, t0);
        dOsc.connect(dGain);
        dGain.connect(nasalFilter);
        dOsc.start(t0);
        dOsc.stop(endT + 0.02);
      }
    }

    amp.connect(this._masterGain);
    chanter.start(t0);
    chanter.stop(endT + 0.02);
  }

  // 5) Steppe Morin Khuur: bowed horsehair glide portamento + woody trapezoidal formant + deep vibrato
  _voiceSteppeMorinKhuur(ctx, freq, t0, dur, vel) {
    const endT = t0 + Math.max(0.28, dur + 0.12);
    const boxFormant = ctx.createBiquadFilter();
    boxFormant.type = 'lowpass';
    safeAudioParamSet(boxFormant.frequency, 'setValueAtTime', clampFinite(freq * 3.4, 520, 2200, 1350), t0);
    safeAudioParamSet(boxFormant.Q, 'setValueAtTime', 2.3, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.26 * vel, t0 + 0.068);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.23 * vel, Math.max(t0 + 0.08, endT - 0.08));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const oscSaw = ctx.createOscillator();
    const oscTri = ctx.createOscillator();
    oscSaw.type = 'sawtooth';
    oscTri.type = 'triangle';
    const glideStart = Math.max(32, freq * 0.972);
    safeAudioParamSet(oscSaw.frequency, 'setValueAtTime', glideStart, t0);
    safeAudioParamSet(oscSaw.frequency, 'exponentialRampToValueAtTime', freq, t0 + 0.065);
    safeAudioParamSet(oscTri.frequency, 'setValueAtTime', glideStart * 1.002, t0);
    safeAudioParamSet(oscTri.frequency, 'exponentialRampToValueAtTime', freq * 1.002, t0 + 0.065);

    this._attachVibratoLfo(ctx, oscSaw.frequency, t0, endT + 0.02, 4.8, freq * 0.015, 0.11);

    const triGain = ctx.createGain();
    safeAudioParamSet(triGain.gain, 'setValueAtTime', 0.65, t0);

    oscSaw.connect(boxFormant);
    oscTri.connect(triGain);
    triGain.connect(boxFormant);
    this._spawnNoiseBurst(ctx, boxFormant, t0, 0.04, 'bandpass', 1100, 2.0, 0.045 * vel);
    boxFormant.connect(amp);
    amp.connect(this._masterGain);

    oscSaw.start(t0);
    oscTri.start(t0);
    oscSaw.stop(endT + 0.02);
    oscTri.stop(endT + 0.02);
  }

  // 6) Tavern Spruce Fiddle: brisk rosin bow-bite + bright spruce bridge resonance + lively vibrato
  _voiceTavernSpruceFiddle(ctx, freq, t0, dur, vel, articulation) {
    const isStaccato = articulation === 'staccato';
    const effDur = isStaccato ? Math.max(0.12, dur * 0.6) : Math.max(0.2, dur + 0.06);
    const endT = t0 + effDur;

    const bridgeFilter = ctx.createBiquadFilter();
    bridgeFilter.type = 'lowpass';
    safeAudioParamSet(bridgeFilter.frequency, 'setValueAtTime', Math.min(5400, freq * 5.2), t0);
    safeAudioParamSet(bridgeFilter.Q, 'setValueAtTime', 1.8, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.24 * vel, t0 + 0.026);
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscB.type = 'sawtooth';
    safeAudioParamSet(oscA.frequency, 'setValueAtTime', freq, t0);
    safeAudioParamSet(oscB.frequency, 'setValueAtTime', freq * 1.003, t0);
    this._attachVibratoLfo(ctx, oscA.frequency, t0, endT + 0.02, 6.2, freq * 0.011, 0.07);

    const gB = ctx.createGain();
    safeAudioParamSet(gB.gain, 'setValueAtTime', 0.45, t0);

    oscA.connect(bridgeFilter);
    oscB.connect(gB);
    gB.connect(bridgeFilter);
    this._spawnNoiseBurst(ctx, bridgeFilter, t0, 0.022, 'bandpass', 2750, 3.0, 0.06 * vel);
    bridgeFilter.connect(amp);
    amp.connect(this._masterGain);

    oscA.start(t0);
    oscB.start(t0);
    oscA.stop(endT + 0.02);
    oscB.stop(endT + 0.02);
  }

  // 7) Whitegull Sailor Button Accordion: musette triple-detuned free reeds + bellows swell
  _voiceSailorAccordion(ctx, freq, t0, dur, vel) {
    const endT = t0 + Math.max(0.2, dur + 0.05);
    const grille = ctx.createBiquadFilter();
    grille.type = 'lowpass';
    safeAudioParamSet(grille.frequency, 'setValueAtTime', 2350, t0);
    safeAudioParamSet(grille.Q, 'setValueAtTime', 1.2, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.23 * vel, t0 + 0.042);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.21 * vel, Math.max(t0 + 0.05, endT - 0.045));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const reeds = [
      ['sawtooth', 1.0, 0.48],
      ['sawtooth', 1.0064, 0.36],
      ['triangle', 0.9948, 0.38],
    ];
    for (const [type, detuneMult, w] of reeds) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      safeAudioParamSet(osc.frequency, 'setValueAtTime', freq * detuneMult, t0);
      safeAudioParamSet(g.gain, 'setValueAtTime', w, t0);
      osc.connect(g);
      g.connect(grille);
      osc.start(t0);
      osc.stop(endT + 0.02);
    }
    grille.connect(amp);
    amp.connect(this._masterGain);
  }

  // 8) Pearwood Bent-Neck Pipa: crisp plectrum attack + optional rapid `tremolo` (`轮指`) roll
  _voicePearwoodPipa(ctx, freq, t0, dur, vel, articulation) {
    const strikes =
      articulation === 'tremolo' && dur >= 0.35
        ? Math.min(5, Math.max(3, Math.floor(dur / 0.085)))
        : 1;
    const subGap = strikes > 1 ? dur / strikes : dur;

    for (let s = 0; s < strikes; s++) {
      const st = t0 + s * subGap;
      const tail = strikes > 1 ? Math.max(0.18, subGap * 1.4) : Math.max(0.28, dur * 1.2);
      const subVel = strikes > 1 ? vel * (0.88 - s * 0.05) : vel;

      const body = ctx.createBiquadFilter();
      body.type = 'lowpass';
      safeAudioParamSet(body.frequency, 'setValueAtTime', Math.min(7500, freq * 8.0), st);
      safeAudioParamSet(
        body.frequency,
        'exponentialRampToValueAtTime',
        Math.max(360, freq * 2.2),
        st + tail
      );

      const amp = ctx.createGain();
      safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, st);
      safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.27 * subVel, st + 0.004);
      safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, st + tail);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      safeAudioParamSet(osc1.frequency, 'setValueAtTime', freq * 1.012, st);
      safeAudioParamSet(osc1.frequency, 'exponentialRampToValueAtTime', freq, st + 0.014);
      safeAudioParamSet(osc2.frequency, 'setValueAtTime', Math.min(12000, freq * 2.0), st);

      const g2 = ctx.createGain();
      safeAudioParamSet(g2.gain, 'setValueAtTime', 0.35, st);

      osc1.connect(body);
      osc2.connect(g2);
      g2.connect(body);
      this._spawnNoiseBurst(ctx, body, st, 0.012, 'highpass', 2800, 1.4, 0.09 * subVel);
      body.connect(amp);
      amp.connect(this._masterGain);

      osc1.start(st);
      osc2.start(st);
      osc1.stop(st + tail + 0.02);
      osc2.stop(st + tail + 0.02);
    }
  }

  // 9) Dawnlight Coiled Brass Hunting Horn: brass-bloom filter sweep over natural harmonic partials
  _voiceBrassHuntingHorn(ctx, freq, t0, dur, vel) {
    const endT = t0 + Math.max(0.24, dur + 0.1);
    const bell = ctx.createBiquadFilter();
    bell.type = 'lowpass';
    safeAudioParamSet(bell.frequency, 'setValueAtTime', Math.max(260, freq * 1.1), t0);
    safeAudioParamSet(
      bell.frequency,
      'exponentialRampToValueAtTime',
      Math.min(4200, freq * 5.6),
      t0 + 0.065
    );
    safeAudioParamSet(
      bell.frequency,
      'exponentialRampToValueAtTime',
      Math.max(420, freq * 2.8),
      endT
    );
    safeAudioParamSet(bell.Q, 'setValueAtTime', 2.1, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.27 * vel, t0 + 0.048);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.23 * vel, Math.max(t0 + 0.06, endT - 0.06));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const harmonics = [
      ['sawtooth', 1.0, 0.65],
      ['triangle', 2.0, 0.28],
      ['sine', 3.0, 0.16],
    ];
    for (const [type, mult, w] of harmonics) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      safeAudioParamSet(osc.frequency, 'setValueAtTime', Math.min(12000, freq * mult), t0);
      safeAudioParamSet(g.gain, 'setValueAtTime', w, t0);
      osc.connect(g);
      g.connect(bell);
      osc.start(t0);
      osc.stop(endT + 0.02);
    }
    bell.connect(amp);
    amp.connect(this._masterGain);
  }

  // 10) Sheepskin Bronze-Jingle Tambourine: pitch-drop sheepskin membrane thump + metallic jingle burst
  _voiceSheepskinTambourine(ctx, freq, t0, _dur, vel) {
    const drumRoot = clampFinite(freq * 0.45, 92, 260, 145);
    const drumOsc = ctx.createOscillator();
    const drumAmp = ctx.createGain();
    drumOsc.type = 'triangle';
    safeAudioParamSet(drumOsc.frequency, 'setValueAtTime', drumRoot * 1.9, t0);
    safeAudioParamSet(drumOsc.frequency, 'exponentialRampToValueAtTime', drumRoot, t0 + 0.075);

    safeAudioParamSet(drumAmp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(drumAmp.gain, 'linearRampToValueAtTime', 0.32 * vel, t0 + 0.004);
    safeAudioParamSet(drumAmp.gain, 'exponentialRampToValueAtTime', 0.0001, t0 + 0.16);

    drumOsc.connect(drumAmp);
    drumAmp.connect(this._masterGain);
    drumOsc.start(t0);
    drumOsc.stop(t0 + 0.18);

    // Bronze jingles: double shimmer burst + high metallic ring partials
    this._spawnNoiseBurst(ctx, this._masterGain, t0, 0.095, 'highpass', 4600, 1.8, 0.16 * vel);
    this._spawnNoiseBurst(ctx, this._masterGain, t0 + 0.032, 0.11, 'bandpass', 6800, 3.2, 0.12 * vel);

    const jingleOsc = ctx.createOscillator();
    const jingleAmp = ctx.createGain();
    jingleOsc.type = 'square';
    safeAudioParamSet(jingleOsc.frequency, 'setValueAtTime', 5240, t0);
    safeAudioParamSet(jingleAmp.gain, 'setValueAtTime', 0.035 * vel, t0);
    safeAudioParamSet(jingleAmp.gain, 'exponentialRampToValueAtTime', 0.0001, t0 + 0.09);
    jingleOsc.connect(jingleAmp);
    jingleAmp.connect(this._masterGain);
    jingleOsc.start(t0);
    jingleOsc.stop(t0 + 0.1);
  }

  // 11) Traveler Ten-Hole Silver Harmonica: blues breath pitch-bend + cupped-hand warm reed tremolo
  _voiceSilverHarmonica(ctx, freq, t0, dur, vel) {
    const endT = t0 + Math.max(0.2, dur + 0.06);
    const cupFilter = ctx.createBiquadFilter();
    cupFilter.type = 'bandpass';
    safeAudioParamSet(cupFilter.frequency, 'setValueAtTime', clampFinite(freq * 2.1, 680, 2600, 1450), t0);
    safeAudioParamSet(cupFilter.Q, 'setValueAtTime', 1.35, t0);

    const amp = ctx.createGain();
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.0001, t0);
    safeAudioParamSet(amp.gain, 'linearRampToValueAtTime', 0.25 * vel, t0 + 0.038);
    safeAudioParamSet(amp.gain, 'setValueAtTime', 0.22 * vel, Math.max(t0 + 0.05, endT - 0.04));
    safeAudioParamSet(amp.gain, 'exponentialRampToValueAtTime', 0.0001, endT);

    const reed1 = ctx.createOscillator();
    const reed2 = ctx.createOscillator();
    reed1.type = 'sawtooth';
    reed2.type = 'triangle';
    const bendFrom = Math.max(40, freq * 0.974);
    safeAudioParamSet(reed1.frequency, 'setValueAtTime', bendFrom, t0);
    safeAudioParamSet(reed1.frequency, 'exponentialRampToValueAtTime', freq, t0 + 0.052);
    safeAudioParamSet(reed2.frequency, 'setValueAtTime', bendFrom * 1.004, t0);
    safeAudioParamSet(reed2.frequency, 'exponentialRampToValueAtTime', freq * 1.004, t0 + 0.052);
    this._attachVibratoLfo(ctx, reed1.frequency, t0, endT + 0.02, 5.2, freq * 0.012, 0.08);

    reed1.connect(cupFilter);
    reed2.connect(cupFilter);
    cupFilter.connect(amp);
    amp.connect(this._masterGain);

    reed1.start(t0);
    reed2.start(t0);
    reed1.stop(endT + 0.02);
    reed2.stop(endT + 0.02);
  }

  // 12) Subterranean Star-Crystal Glockenspiel: Euler-Bernoulli 1 : 2.756 : 5.404 inharmonic chime bars
  _voiceCrystalGlockenspiel(ctx, freq, t0, dur, vel) {
    const tail = Math.max(0.75, dur * 2.1);
    const barModes = [
      [1.0, 0.24, tail],
      [2.756, 0.095, tail * 0.52],
      [5.404, 0.042, tail * 0.28],
    ];
    for (const [ratio, gainWeight, modeTail] of barModes) {
      const modeHz = freq * ratio;
      if (modeHz > 14500) continue;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      safeAudioParamSet(osc.frequency, 'setValueAtTime', modeHz, t0);
      safeAudioParamSet(env.gain, 'setValueAtTime', 0.0001, t0);
      safeAudioParamSet(env.gain, 'linearRampToValueAtTime', gainWeight * vel, t0 + 0.003);
      safeAudioParamSet(env.gain, 'exponentialRampToValueAtTime', 0.0001, t0 + modeTail);
      osc.connect(env);
      env.connect(this._masterGain);
      osc.start(t0);
      osc.stop(t0 + modeTail + 0.02);
    }
  }
}

// ============================================================================
// 6. 36 Multi-Bar Bardic Songs Repertoire (10 + 8 + 10 + 8 = 36 Songs)
// ============================================================================

const RAW_BARDIC_SONGS_36 = [
  // --------------------------------------------------------------------------
  // Category A: 市井与酒馆欢歌 (`tavern_folk_joy`, 10 Songs)
  // --------------------------------------------------------------------------
  {
    id: 'song_01_millwheel_waltz',
    titleZh: '《碎石水车圆舞曲》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['tavern_spruce_fiddle', 'oak_lute', 'sailor_button_accordion'],
    bpm: 138,
    timeSignature: [3, 4],
    modeScale: 'ionian',
    keyRoot: 'G4',
    lyricsZh: '溪水推转老木轮，麦香漫过石桥春。',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 1], ['G4', 1, 1], ['B4', 2, 1], ['D5', 3, 2], ['B4', 5, 1],
      ['C5', 6, 1], ['A4', 7, 1], ['F#4', 8, 1], ['G4', 9, 2], ['D4', 11, 1],
      ['E4', 12, 1], ['G4', 13, 1], ['C5', 14, 1], ['B4', 15, 1.5], ['A4', 16.5, 0.5], ['G4', 17, 1],
      ['A4', 18, 1], ['F#4', 19, 1], ['D4', 20, 1], ['G4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['G3', 'B3', 'D4'], 0, 3], ['I', ['G3', 'D4', 'B4'], 3, 3],
      ['V7', ['D3', 'A3', 'C4', 'F#4'], 6, 3], ['I', ['G3', 'B3', 'D4'], 9, 3],
      ['IV', ['C3', 'G3', 'E4'], 12, 3], ['I', ['G3', 'B3', 'D4'], 15, 3],
      ['V7', ['D3', 'A3', 'F#4'], 18, 3], ['I', ['G2', 'D3', 'B3', 'G4'], 21, 3],
    ]),
  },
  {
    id: 'song_02_three_mugs_dark_rye',
    titleZh: '《三杯黑麦啤》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['sailor_button_accordion', 'tavern_spruce_fiddle', 'sheepskin_tambourine'],
    bpm: 132,
    timeSignature: [4, 4],
    modeScale: 'mixolydian',
    keyRoot: 'D4',
    lyricsZh: '第一杯敬风尘路，第三杯醉倒老火炉！',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 0.5], ['F#4', 0.5, 0.5], ['A4', 1, 1], ['A4', 2, 0.5], ['B4', 2.5, 0.5], ['A4', 3, 1],
      ['G4', 4, 0.5], ['A4', 4.5, 0.5], ['B4', 5, 1], ['C5', 6, 1], ['A4', 7, 1],
      ['D5', 8, 1], ['C5', 9, 1], ['B4', 10, 0.5], ['A4', 10.5, 0.5], ['G4', 11, 1],
      ['F#4', 12, 0.5], ['G4', 12.5, 0.5], ['A4', 13, 1], ['D4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['D3', 'A3', 'F#4'], 0, 4], ['bVII', ['C3', 'G3', 'E4'], 4, 4],
      ['IV', ['G2', 'D3', 'B3'], 8, 4], ['V-I', ['A2', 'E3', 'D4'], 12, 4],
    ]),
  },
  {
    id: 'song_03_copper_anvil_sparks',
    titleZh: '《铜砧铁匠的火花》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['sheepskin_tambourine', 'oak_lute', 'brass_hunting_horn'],
    bpm: 126,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'E4',
    lyricsZh: '重锤落处金星溅，百炼新锄趁春耕。',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 1, 0.92, 'staccato'], ['B4', 1, 1, 0.9, 'staccato'], ['A4', 2, 0.5], ['G4', 2.5, 0.5], ['E4', 3, 1],
      ['F#4', 4, 0.5], ['G4', 4.5, 0.5], ['A4', 5, 1], ['B4', 6, 1.5], ['C#5', 7.5, 0.5],
      ['D5', 8, 1], ['B4', 9, 1], ['C#5', 10, 0.5], ['B4', 10.5, 0.5], ['A4', 11, 1],
      ['G4', 12, 0.5], ['F#4', 12.5, 0.5], ['E4', 13, 1], ['E4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['E3', 'B3', 'G4'], 0, 4], ['IV', ['A2', 'E3', 'C#4'], 4, 4],
      ['bVII', ['D3', 'A3', 'F#4'], 8, 4], ['i', ['E2', 'B2', 'E3'], 12, 4],
    ]),
  },
  {
    id: 'song_04_bakery_morning_hearth',
    titleZh: '《面包房的清晨》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['oak_lute', 'bamboo_transverse_flute', 'pocket_silver_harmonica'],
    bpm: 112,
    timeSignature: [6, 8],
    modeScale: 'ionian',
    keyRoot: 'F4',
    lyricsZh: '红砖烤炉柴火旺，头屉麦饼带蜜香。',
    melodyNotes: buildMelodyTrack([
      ['F4', 0, 1], ['A4', 1, 0.5], ['C5', 1.5, 1.5], ['D5', 3, 1], ['C5', 4, 0.5], ['A4', 4.5, 1.5],
      ['Bb4', 6, 1], ['A4', 7, 0.5], ['G4', 7.5, 1.5], ['F4', 9, 1.5], ['C4', 10.5, 1.5],
      ['F4', 12, 1], ['G4', 13, 0.5], ['A4', 13.5, 1.5], ['Bb4', 15, 1], ['C5', 16, 0.5], ['D5', 16.5, 1.5],
      ['C5', 18, 1.5], ['G4', 19.5, 1.5], ['F4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['F3', 'C4', 'A4'], 0, 6], ['IV-V', ['Bb2', 'F3', 'C4'], 6, 6],
      ['vi-IV', ['D3', 'A3', 'Bb3'], 12, 6], ['V-I', ['C3', 'G3', 'F4'], 18, 6],
    ]),
  },
  {
    id: 'song_05_landlady_red_apron',
    titleZh: '《河畔老板娘的红围裙》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['tavern_spruce_fiddle', 'oak_lute', 'sheepskin_tambourine'],
    bpm: 136,
    timeSignature: [4, 4],
    modeScale: 'ionian',
    keyRoot: 'A4',
    lyricsZh: '红围裙边银匙响，笑骂醉汉莫赊账。',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 0.5], ['A4', 0.5, 0.5], ['C#5', 1, 0.5], ['E5', 1.5, 0.5], ['D5', 2, 0.5], ['C#5', 2.5, 0.5], ['B4', 3, 1],
      ['A4', 4, 0.5], ['B4', 4.5, 0.5], ['C#5', 5, 1], ['F#4', 6, 1], ['E4', 7, 1],
      ['A4', 8, 0.5], ['B4', 8.5, 0.5], ['C#5', 9, 0.5], ['D5', 9.5, 0.5], ['E5', 10, 1], ['C#5', 11, 1],
      ['D5', 12, 0.5], ['B4', 12.5, 0.5], ['G#4', 13, 1], ['A4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['A2', 'E3', 'C#4'], 0, 4], ['vi-V', ['F#2', 'C#3', 'E3'], 4, 4],
      ['I-IV', ['A2', 'E3', 'D4'], 8, 4], ['V7-I', ['E3', 'B3', 'A3'], 12, 4],
    ]),
  },
  {
    id: 'song_06_cobblestone_rain_dance',
    titleZh: '《青石巷的踏雨舞》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['pearwood_pipa', 'bamboo_transverse_flute', 'sheepskin_tambourine'],
    bpm: 128,
    timeSignature: [2, 4],
    modeScale: 'pentatonic_major',
    keyRoot: 'C5',
    lyricsZh: '急雨敲檐珠乱跳，木屐踩碎小水洼。',
    melodyNotes: buildMelodyTrack([
      ['G4', 0, 0.5, 0.85, 'staccato'], ['A4', 0.5, 0.5, 0.85, 'staccato'], ['C5', 1, 0.5], ['D5', 1.5, 0.5],
      ['E5', 2, 1], ['C5', 3, 1], ['D5', 4, 0.5], ['E5', 4.5, 0.5], ['G5', 5, 1],
      ['E5', 6, 0.5], ['D5', 6.5, 0.5], ['C5', 7, 1], ['A4', 8, 0.5], ['C5', 8.5, 0.5],
      ['D5', 9, 1], ['G4', 10, 0.5], ['A4', 10.5, 0.5], ['C5', 11, 1],
      ['D5', 12, 0.5], ['E5', 12.5, 0.5], ['D5', 13, 0.5], ['A4', 13.5, 0.5], ['C5', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['C3', 'G3', 'E4'], 0, 4], ['V', ['G2', 'D3', 'B3'], 4, 4],
      ['vi', ['A2', 'E3', 'C4'], 8, 4], ['V-I', ['G2', 'D3', 'C4'], 12, 4],
    ]),
  },
  {
    id: 'song_07_peddler_rattling_bell',
    titleZh: '《货郎担上的铜铃铛》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['pearwood_pipa', 'pocket_silver_harmonica', 'crystal_glockenspiel'],
    bpm: 120,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_major',
    keyRoot: 'D4',
    lyricsZh: '摇铃走遍东西巷，绒线胭脂换蜜糖。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 0.5], ['B4', 0.5, 0.5], ['D5', 1, 1], ['B4', 2, 0.5], ['A4', 2.5, 0.5], ['F#4', 3, 1],
      ['E4', 4, 0.5], ['F#4', 4.5, 0.5], ['A4', 5, 1], ['B4', 6, 2],
      ['D5', 8, 0.5], ['E5', 8.5, 0.5], ['F#5', 9, 1], ['E5', 10, 0.5], ['D5', 10.5, 0.5], ['B4', 11, 1],
      ['A4', 12, 0.5], ['F#4', 12.5, 0.5], ['E4', 13, 1], ['D4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['D3', 'A3', 'F#4'], 0, 4], ['V', ['A2', 'E3', 'B3'], 4, 4],
      ['vi', ['B2', 'F#3', 'D4'], 8, 4], ['V-I', ['A2', 'E3', 'D4'], 12, 4],
    ]),
  },
  {
    id: 'song_08_old_miller_fat_cat',
    titleZh: '《磨坊主与偷麦橘猫》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['oak_lute', 'tavern_spruce_fiddle', 'pocket_silver_harmonica'],
    bpm: 124,
    timeSignature: [6, 8],
    modeScale: 'mixolydian',
    keyRoot: 'G4',
    lyricsZh: '麻袋背后黄尾翘，捉鼠不成反打鼾。',
    melodyNotes: buildMelodyTrack([
      ['G4', 0, 1], ['B4', 1, 0.5], ['D5', 1.5, 1], ['B4', 2.5, 0.5], ['C5', 3, 1], ['A4', 4, 0.5], ['F4', 4.5, 1.5],
      ['G4', 6, 1], ['A4', 7, 0.5], ['B4', 7.5, 1.5], ['D5', 9, 1.5], ['G4', 10.5, 1.5],
      ['E5', 12, 1], ['D5', 13, 0.5], ['C5', 13.5, 1.5], ['B4', 15, 1], ['A4', 16, 0.5], ['G4', 16.5, 1.5],
      ['F4', 18, 1], ['A4', 19, 0.5], ['D4', 19.5, 1.5], ['G4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I-bVII', ['G3', 'D4', 'F4'], 0, 6], ['I', ['G2', 'D3', 'B3'], 6, 6],
      ['IV-I', ['C3', 'G3', 'D4'], 12, 6], ['bVII-I', ['F3', 'C4', 'G3'], 18, 6],
    ]),
  },
  {
    id: 'song_09_lantern_bridge_nightfair',
    titleZh: '《灯笼桥头的夜市集》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['pearwood_pipa', 'elven_gilded_harp', 'bamboo_transverse_flute'],
    bpm: 116,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_major',
    keyRoot: 'G4',
    lyricsZh: '千盏红灯映碧波，糖梨香气绕桥头。',
    melodyNotes: buildMelodyTrack([
      ['D5', 0, 1, 0.85, 'tremolo'], ['B4', 1, 0.5], ['A4', 1.5, 0.5], ['G4', 2, 1], ['E4', 3, 1],
      ['G4', 4, 0.5], ['A4', 4.5, 0.5], ['B4', 5, 1], ['D5', 6, 2, 0.88, 'tremolo'],
      ['E5', 8, 1], ['G5', 9, 1], ['E5', 10, 0.5], ['D5', 10.5, 0.5], ['B4', 11, 1],
      ['A4', 12, 1], ['B4', 13, 0.5], ['A4', 13.5, 0.5], ['G4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['G3', 'D4', 'B4'], 0, 4], ['vi', ['E3', 'B3', 'G4'], 4, 4],
      ['IV', ['C3', 'G3', 'E4'], 8, 4], ['V-I', ['D3', 'A3', 'G4'], 12, 4],
    ]),
  },
  {
    id: 'song_10_roast_goose_golden_crust',
    titleZh: '《金皮烤鹅出炉喽》',
    category: 'tavern_folk_joy',
    recommendedInstruments: ['oak_lute', 'sailor_button_accordion', 'brass_hunting_horn'],
    bpm: 130,
    timeSignature: [4, 4],
    modeScale: 'ionian',
    keyRoot: 'C4',
    lyricsZh: '蜜汁脆皮滋滋响，满桌刀叉齐举觞。',
    melodyNotes: buildMelodyTrack([
      ['C4', 0, 0.5], ['E4', 0.5, 0.5], ['G4', 1, 1], ['C5', 2, 1], ['G4', 3, 1],
      ['A4', 4, 0.5], ['B4', 4.5, 0.5], ['C5', 5, 1], ['D5', 6, 2],
      ['E5', 8, 1], ['D5', 9, 0.5], ['C5', 9.5, 0.5], ['B4', 10, 0.5], ['A4', 10.5, 0.5], ['G4', 11, 1],
      ['F4', 12, 0.5], ['E4', 12.5, 0.5], ['D4', 13, 1], ['C4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['C3', 'G3', 'E4'], 0, 4], ['IV-V', ['F3', 'C4', 'G3'], 4, 4],
      ['I-vi', ['C3', 'G3', 'A3'], 8, 4], ['ii-V-I', ['F2', 'G2', 'C3'], 12, 4],
    ]),
  },

  // --------------------------------------------------------------------------
  // Category B: 远洋航海船歌 (`maritime_sea_shanties`, 8 Songs)
  // --------------------------------------------------------------------------
  {
    id: 'song_11_haul_the_staysail',
    titleZh: '《拉紧三角帆！》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['sailor_button_accordion', 'tavern_spruce_fiddle', 'sheepskin_tambourine'],
    bpm: 122,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'D4',
    lyricsZh: '嘿哟齐力拉主缆，乘风劈开白浪山！',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 1], ['A4', 1, 1], ['A4', 2, 0.5], ['G4', 2.5, 0.5], ['F4', 3, 1],
      ['G4', 4, 1], ['A4', 5, 1], ['C5', 6, 1], ['A4', 7, 1],
      ['D5', 8, 1.5], ['C5', 9.5, 0.5], ['B4', 10, 1], ['A4', 11, 1],
      ['G4', 12, 0.5], ['F4', 12.5, 0.5], ['E4', 13, 1], ['D4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['D3', 'A3', 'F4'], 0, 4], ['bVII', ['C3', 'G3', 'E4'], 4, 4],
      ['i-IV', ['D3', 'A3', 'G3'], 8, 4], ['v-i', ['A2', 'E3', 'D3'], 12, 4],
    ]),
  },
  {
    id: 'song_12_whitegull_lighthouse_pa',
    titleZh: '《白鸥湾的灯塔老爹》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['pocket_silver_harmonica', 'sailor_button_accordion', 'oak_lute'],
    bpm: 104,
    timeSignature: [3, 4],
    modeScale: 'ionian',
    keyRoot: 'F4',
    lyricsZh: '风雪夜里添鲸油，一束暖光引归舟。',
    melodyNotes: buildMelodyTrack([
      ['C4', 0, 1], ['F4', 1, 2], ['A4', 3, 2], ['G4', 5, 1],
      ['F4', 6, 1.5], ['E4', 7.5, 0.5], ['D4', 8, 1], ['C4', 9, 3],
      ['F4', 12, 1], ['A4', 13, 1], ['C5', 14, 1], ['D5', 15, 2], ['C5', 17, 1],
      ['Bb4', 18, 1], ['A4', 19, 1], ['G4', 20, 1], ['F4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['F2', 'C3', 'A3'], 0, 6], ['ii-V', ['D3', 'G2', 'C3'], 6, 6],
      ['I-vi', ['F3', 'C4', 'D3'], 12, 6], ['IV-V-I', ['Bb2', 'C3', 'F3'], 18, 6],
    ]),
  },
  {
    id: 'song_13_leviathan_south_sea_leap',
    titleZh: '《巨鲸跃出南洋面》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['brass_hunting_horn', 'sailor_button_accordion', 'highland_plaid_bagpipe'],
    bpm: 118,
    timeSignature: [6, 8],
    modeScale: 'mixolydian',
    keyRoot: 'G4',
    lyricsZh: '银脊破浪溅长虹，潮声轰鸣万顷风。',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 1], ['G4', 1, 0.5], ['B4', 1.5, 1.5], ['D5', 3, 1.5], ['E5', 4.5, 1.5],
      ['F5', 6, 1.5], ['E5', 7.5, 1.5], ['D5', 9, 3],
      ['C5', 12, 1], ['B4', 13, 0.5], ['A4', 13.5, 1.5], ['G4', 15, 1.5], ['B4', 16.5, 1.5],
      ['A4', 18, 1.5], ['F4', 19.5, 1.5], ['G4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['G2', 'D3', 'B3'], 0, 6], ['bVII-I', ['F2', 'C3', 'G3'], 6, 6],
      ['IV-I', ['C3', 'G3', 'B3'], 12, 6], ['bVII-I', ['F2', 'D3', 'G2'], 18, 6],
    ]),
  },
  {
    id: 'song_14_rum_and_compass_needle',
    titleZh: '《朗姆酒与罗盘针》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['tavern_spruce_fiddle', 'sailor_button_accordion', 'pocket_silver_harmonica'],
    bpm: 134,
    timeSignature: [4, 4],
    modeScale: 'mixolydian',
    keyRoot: 'A4',
    lyricsZh: '木桶烈酒敬南十字，磁针永远指天涯。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 0.5], ['C#5', 0.5, 0.5], ['E5', 1, 1], ['D5', 2, 0.5], ['C#5', 2.5, 0.5], ['B4', 3, 1],
      ['G4', 4, 1], ['B4', 5, 1], ['A4', 6, 2],
      ['C#5', 8, 0.5], ['D5', 8.5, 0.5], ['E5', 9, 1], ['G5', 10, 1], ['E5', 11, 1],
      ['D5', 12, 0.5], ['C#5', 12.5, 0.5], ['B4', 13, 1], ['A4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['A2', 'E3', 'C#4'], 0, 4], ['bVII-I', ['G2', 'D3', 'A3'], 4, 4],
      ['I-bVII', ['A2', 'E3', 'G3'], 8, 4], ['IV-I', ['D3', 'E3', 'A2'], 12, 4],
    ]),
  },
  {
    id: 'song_15_weigh_anchor_at_dawn',
    titleZh: '《破晓起锚向东洋》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['brass_hunting_horn', 'sailor_button_accordion', 'sheepskin_tambourine'],
    bpm: 116,
    timeSignature: [4, 4],
    modeScale: 'ionian',
    keyRoot: 'C4',
    lyricsZh: '铁链出水滴寒露，朝阳染红主桅帆。',
    melodyNotes: buildMelodyTrack([
      ['G3', 0, 1], ['C4', 1, 1], ['E4', 2, 1], ['G4', 3, 1],
      ['A4', 4, 1.5], ['G4', 5.5, 0.5], ['E4', 6, 2],
      ['F4', 8, 1], ['A4', 9, 1], ['G4', 10, 1], ['C5', 11, 1],
      ['B4', 12, 1], ['D5', 13, 1], ['C5', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['C2', 'G2', 'E3'], 0, 4], ['IV-I', ['F2', 'C3', 'G3'], 4, 4],
      ['IV-I', ['F2', 'A2', 'C3'], 8, 4], ['V-I', ['G2', 'B2', 'C3'], 12, 4],
    ]),
  },
  {
    id: 'song_16_coral_reef_mermaid_mist',
    titleZh: '《珊瑚礁上的雾中歌声》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['elven_gilded_harp', 'bamboo_transverse_flute', 'crystal_glockenspiel'],
    bpm: 92,
    timeSignature: [3, 4],
    modeScale: 'aeolian',
    keyRoot: 'A4',
    lyricsZh: '海雾轻拢青礁石，谁拨银弦伴潮汐。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 2], ['C5', 2, 1], ['E5', 3, 2], ['D5', 5, 1],
      ['C5', 6, 1.5], ['B4', 7.5, 0.5], ['A4', 8, 1], ['E4', 9, 3],
      ['F4', 12, 2], ['A4', 14, 1], ['G4', 15, 2], ['B4', 17, 1],
      ['C5', 18, 1.5], ['B4', 19.5, 0.5], ['G#4', 20, 1], ['A4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['A2', 'E3', 'C4'], 0, 6], ['iv-i', ['D3', 'A3', 'E3'], 6, 6],
      ['VI-VII', ['F2', 'C3', 'G2'], 12, 6], ['VI-V-i', ['F2', 'E2', 'A2'], 18, 6],
    ]),
  },
  {
    id: 'song_17_salt_crust_on_the_rigging',
    titleZh: '《缆绳结满白盐霜》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['highland_plaid_bagpipe', 'tavern_spruce_fiddle', 'sailor_button_accordion'],
    bpm: 140,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'E4',
    lyricsZh: '北风卷浪拍船舷，舵轮握紧莫回头！',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 0.5], ['G4', 0.5, 0.5], ['B4', 1, 1], ['E5', 2, 1], ['D5', 3, 1],
      ['C#5', 4, 0.5], ['B4', 4.5, 0.5], ['A4', 5, 1], ['B4', 6, 2],
      ['E5', 8, 1], ['D5', 9, 0.5], ['B4', 9.5, 0.5], ['A4', 10, 1], ['G4', 11, 1],
      ['F#4', 12, 0.5], ['G4', 12.5, 0.5], ['A4', 13, 1], ['E4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['E2', 'B2', 'G3'], 0, 4], ['IV-v', ['A2', 'E3', 'B2'], 4, 4],
      ['i-bVII', ['E3', 'D3', 'A3'], 8, 4], ['bVII-i', ['D2', 'A2', 'E2'], 12, 4],
    ]),
  },
  {
    id: 'song_18_harbor_lights_homeward',
    titleZh: '《归航望见港湾灯》',
    category: 'maritime_sea_shanties',
    recommendedInstruments: ['pocket_silver_harmonica', 'oak_lute', 'sailor_button_accordion'],
    bpm: 96,
    timeSignature: [6, 8],
    modeScale: 'ionian',
    keyRoot: 'Eb4',
    lyricsZh: '远海星沉栈桥亮，热汤已在灶上香。',
    melodyNotes: buildMelodyTrack([
      ['Eb4', 0, 1.5], ['G4', 1.5, 1.5], ['Bb4', 3, 2], ['Ab4', 5, 1],
      ['G4', 6, 1.5], ['F4', 7.5, 1.5], ['Eb4', 9, 3],
      ['Ab4', 12, 1.5], ['C5', 13.5, 1.5], ['Bb4', 15, 2], ['G4', 17, 1],
      ['F4', 18, 1.5], ['G4', 19.5, 1.5], ['Eb4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['Eb2', 'Bb2', 'G3'], 0, 6], ['V-I', ['Bb2', 'F3', 'Eb3'], 6, 6],
      ['IV-I', ['Ab2', 'Eb3', 'G3'], 12, 6], ['ii-V-I', ['F2', 'Bb2', 'Eb2'], 18, 6],
    ]),
  },

  // --------------------------------------------------------------------------
  // Category C: 四国风土与草原林间民谣 (`four_realms_pastoral_ballads`, 10 Songs)
  // --------------------------------------------------------------------------
  {
    id: 'song_19_emerald_bough_moon_harp',
    titleZh: '《翠枝月下竖琴曲》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['elven_gilded_harp', 'bamboo_transverse_flute', 'crystal_glockenspiel'],
    bpm: 88,
    timeSignature: [3, 4],
    modeScale: 'lydian',
    keyRoot: 'F4',
    lyricsZh: '银露滑落翡翠叶，月华轻抚古树弦。',
    melodyNotes: buildMelodyTrack([
      ['F4', 0, 1], ['A4', 1, 1], ['C5', 2, 1], ['E5', 3, 2], ['D5', 5, 1],
      ['B4', 6, 1.5], ['C5', 7.5, 0.5], ['A4', 8, 1], ['G4', 9, 3],
      ['F4', 12, 1], ['C5', 13, 1], ['B4', 14, 1], ['A4', 15, 1.5], ['G4', 16.5, 0.5], ['F4', 17, 1],
      ['G4', 18, 1], ['A4', 19, 1], ['E4', 20, 1], ['F4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I-maj7', ['F2', 'C3', 'A3', 'E4'], 0, 6], ['II', ['G2', 'D3', 'B3'], 6, 6],
      ['I-II', ['F2', 'C3', 'G3'], 12, 6], ['V-I', ['C3', 'G3', 'F3'], 18, 6],
    ]),
  },
  {
    id: 'song_20_chile_steppe_horse_song',
    titleZh: '《敕勒长风牧马歌》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['steppe_morin_khuur', 'bamboo_transverse_flute', 'brass_hunting_horn'],
    bpm: 94,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_minor',
    keyRoot: 'G3',
    lyricsZh: '苍穹如盖草如海，骏马追云入暮霞。',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 1.5], ['G4', 1.5, 0.5], ['Bb4', 2, 2], ['C5', 4, 1], ['Bb4', 5, 1], ['G4', 6, 2],
      ['F4', 8, 1], ['G4', 9, 1], ['D4', 10, 2], ['C4', 12, 1], ['D4', 13, 3],
      ['G4', 16, 1.5], ['Bb4', 17.5, 0.5], ['D5', 18, 2], ['C5', 20, 1], ['Bb4', 21, 1], ['G4', 22, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i-drone', ['G2', 'D3', 'G3'], 0, 8], ['bVII-drone', ['F2', 'C3', 'G3'], 8, 8],
      ['i-fifth', ['G2', 'D3', 'Bb3'], 16, 8],
    ]),
  },
  {
    id: 'song_21_spring_sakura_traveler',
    titleZh: '《春樱吹雪旅人行》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['pearwood_pipa', 'bamboo_transverse_flute', 'elven_gilded_harp'],
    bpm: 102,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_major',
    keyRoot: 'F4',
    lyricsZh: '落樱纷飞沾斗笠，远山钟声送行人。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 1], ['C5', 1, 1], ['D5', 2, 1.5, 0.85, 'tremolo'], ['C5', 3.5, 0.5],
      ['A4', 4, 1], ['G4', 5, 1], ['F4', 6, 2],
      ['G4', 8, 1], ['A4', 9, 0.5], ['C5', 9.5, 0.5], ['D5', 10, 1], ['F5', 11, 1],
      ['D5', 12, 0.5], ['C5', 12.5, 0.5], ['A4', 13, 1], ['F4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['F2', 'C3', 'A3'], 0, 4], ['vi-I', ['D3', 'A3', 'F3'], 4, 4],
      ['II-vi', ['G2', 'D3', 'A3'], 8, 4], ['V-I', ['C3', 'G3', 'F3'], 12, 4],
    ]),
  },
  {
    id: 'song_22_alpine_shepherd_flute',
    titleZh: '《高山牧羊人之笛》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['bamboo_transverse_flute', 'highland_plaid_bagpipe', 'pocket_silver_harmonica'],
    bpm: 100,
    timeSignature: [6, 8],
    modeScale: 'ionian',
    keyRoot: 'D5',
    lyricsZh: '雪峰晴云映草坡，羊铃清脆下山阿。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 1], ['D5', 1, 0.5], ['F#5', 1.5, 1.5], ['E5', 3, 1], ['D5', 4, 0.5], ['B4', 4.5, 1.5],
      ['A4', 6, 1.5], ['F#4', 7.5, 1.5], ['E4', 9, 3],
      ['F#4', 12, 1], ['A4', 13, 0.5], ['D5', 13.5, 1.5], ['E5', 15, 1], ['F#5', 16, 0.5], ['E5', 16.5, 1.5],
      ['D5', 18, 1.5], ['A4', 19.5, 1.5], ['D5', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I-IV', ['D3', 'A3', 'G3'], 0, 6], ['I-V', ['D3', 'F#3', 'A2'], 6, 6],
      ['I-vi', ['D3', 'A3', 'B2'], 12, 6], ['V-I', ['A2', 'E3', 'D3'], 18, 6],
    ]),
  },
  {
    id: 'song_23_northern_pine_snowfall',
    titleZh: '《北境松林落雪声》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['elven_gilded_harp', 'crystal_glockenspiel', 'pocket_silver_harmonica'],
    bpm: 84,
    timeSignature: [3, 4],
    modeScale: 'dorian',
    keyRoot: 'D4',
    lyricsZh: '万壑寒松披素雪，木屋炉火映窗红。',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 2], ['A4', 2, 1], ['G4', 3, 2], ['F4', 5, 1],
      ['E4', 6, 2], ['D4', 8, 1], ['A3', 9, 3],
      ['F4', 12, 2], ['A4', 14, 1], ['B4', 15, 2], ['A4', 17, 1],
      ['G4', 18, 1.5], ['F4', 19.5, 0.5], ['E4', 20, 1], ['D4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['D2', 'A2', 'F3'], 0, 6], ['bVII-v', ['C2', 'G2', 'A2'], 6, 6],
      ['III-IV', ['F2', 'C3', 'G2'], 12, 6], ['bVII-i', ['C2', 'A2', 'D2'], 18, 6],
    ]),
  },
  {
    id: 'song_24_golden_wheat_wind_wave',
    titleZh: '《秋风吹过金麦浪》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['oak_lute', 'pocket_silver_harmonica', 'tavern_spruce_fiddle'],
    bpm: 108,
    timeSignature: [4, 4],
    modeScale: 'ionian',
    keyRoot: 'G4',
    lyricsZh: '田埂镰刀闪金光，满车新谷入粮仓。',
    melodyNotes: buildMelodyTrack([
      ['G4', 0, 1], ['A4', 1, 1], ['B4', 2, 1.5], ['D5', 3.5, 0.5],
      ['C5', 4, 1], ['B4', 5, 1], ['A4', 6, 2],
      ['B4', 8, 1], ['C5', 9, 0.5], ['D5', 9.5, 0.5], ['E5', 10, 1], ['B4', 11, 1],
      ['C5', 12, 1], ['A4', 13, 1], ['G4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['G2', 'D3', 'B3'], 0, 4], ['IV-V', ['C3', 'G3', 'D3'], 4, 4],
      ['vi-I', ['E3', 'B3', 'G3'], 8, 4], ['IV-V-I', ['C3', 'D3', 'G2'], 12, 4],
    ]),
  },
  {
    id: 'song_25_bamboo_brook_tea_smoke',
    titleZh: '《竹溪茶棚炊烟起》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['bamboo_transverse_flute', 'pearwood_pipa', 'oak_lute'],
    bpm: 96,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_major',
    keyRoot: 'C4',
    lyricsZh: '泥炉泉沸青梅熟，歇脚行人话桑麻。',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 1], ['G4', 1, 1], ['A4', 2, 1], ['C5', 3, 1],
      ['D5', 4, 1.5], ['C5', 5.5, 0.5], ['A4', 6, 2],
      ['G4', 8, 1], ['A4', 9, 1], ['E4', 10, 1], ['D4', 11, 1],
      ['E4', 12, 1], ['G4', 13, 1], ['C4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['C3', 'G3', 'E4'], 0, 4], ['vi', ['A2', 'E3', 'C4'], 4, 4],
      ['V', ['G2', 'D3', 'A3'], 8, 4], ['I', ['C2', 'G2', 'C3'], 12, 4],
    ]),
  },
  {
    id: 'song_26_highland_heather_march',
    titleZh: '《石楠荒原的风笛行》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['highland_plaid_bagpipe', 'brass_hunting_horn', 'sheepskin_tambourine'],
    bpm: 114,
    timeSignature: [4, 4],
    modeScale: 'mixolydian',
    keyRoot: 'A4',
    lyricsZh: '紫石楠开满山岗，风笛吹彻古驿道。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 1], ['A4', 1, 0.5], ['B4', 1.5, 0.5], ['C#5', 2, 1], ['E5', 3, 1],
      ['D5', 4, 1], ['B4', 5, 0.5], ['G4', 5.5, 0.5], ['A4', 6, 2],
      ['E5', 8, 1], ['F#5', 9, 0.5], ['E5', 9.5, 0.5], ['D5', 10, 1], ['C#5', 11, 1],
      ['B4', 12, 1], ['G4', 13, 1], ['A4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I-drone', ['A2', 'E3', 'A3'], 0, 4], ['bVII-I', ['G2', 'D3', 'A2'], 4, 4],
      ['I-IV', ['A2', 'E3', 'D3'], 8, 4], ['bVII-I', ['G2', 'E3', 'A2'], 12, 4],
    ]),
  },
  {
    id: 'song_27_firefly_reed_ferry',
    titleZh: '《萤火芦苇晚渡舟》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['elven_gilded_harp', 'bamboo_transverse_flute', 'pocket_silver_harmonica'],
    bpm: 86,
    timeSignature: [6, 8],
    modeScale: 'pentatonic_major',
    keyRoot: 'Bb4',
    lyricsZh: '竹篙轻点流萤起，芦花深处系孤舟。',
    melodyNotes: buildMelodyTrack([
      ['F4', 0, 1.5], ['Bb4', 1.5, 1.5], ['C5', 3, 1.5], ['D5', 4.5, 1.5],
      ['F5', 6, 2], ['D5', 8, 1], ['C5', 9, 3],
      ['D5', 12, 1.5], ['C5', 13.5, 1.5], ['Bb4', 15, 1.5], ['G4', 16.5, 1.5],
      ['F4', 18, 1.5], ['G4', 19.5, 1.5], ['Bb4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['Bb2', 'F3', 'D4'], 0, 6], ['V', ['F2', 'C3', 'A3'], 6, 6],
      ['vi', ['G2', 'D3', 'Bb3'], 12, 6], ['V-I', ['F2', 'C3', 'Bb2'], 18, 6],
    ]),
  },
  {
    id: 'song_28_border_watchfire_homesick',
    titleZh: '《边塞篝火思乡引》',
    category: 'four_realms_pastoral_ballads',
    recommendedInstruments: ['steppe_morin_khuur', 'pocket_silver_harmonica', 'pearwood_pipa'],
    bpm: 90,
    timeSignature: [4, 4],
    modeScale: 'pentatonic_minor',
    keyRoot: 'E4',
    lyricsZh: '霜风吹断关山月，篝火微明梦故园。',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 1.5], ['G4', 1.5, 0.5], ['A4', 2, 1], ['B4', 3, 1],
      ['D5', 4, 1.5], ['B4', 5.5, 0.5], ['A4', 6, 2],
      ['G4', 8, 1], ['A4', 9, 1], ['E4', 10, 1.5], ['D4', 11.5, 0.5],
      ['E4', 12, 1], ['G4', 13, 1], ['E4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['E2', 'B2', 'G3'], 0, 4], ['bVII-iv', ['D2', 'A2', 'E3'], 4, 4],
      ['III-bVII', ['G2', 'D3', 'A2'], 8, 4], ['i', ['E2', 'B2', 'E3'], 12, 4],
    ]),
  },

  // --------------------------------------------------------------------------
  // Category D: 迷宫探险与古老史诗 (`labyrinth_and_ancient_epics`, 8 Songs)
  // --------------------------------------------------------------------------
  {
    id: 'song_29_golden_ladle_exiled_chef',
    titleZh: '《金勺御厨流放曲》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['oak_lute', 'tavern_spruce_fiddle', 'sailor_button_accordion'],
    bpm: 112,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'G4',
    lyricsZh: '昔掌王庭金玉膳，今煨迷宫魔物汤！',
    melodyNotes: buildMelodyTrack([
      ['G4', 0, 1], ['Bb4', 1, 0.5], ['C5', 1.5, 0.5], ['D5', 2, 1.5], ['C5', 3.5, 0.5],
      ['Bb4', 4, 1], ['A4', 5, 1], ['G4', 6, 2],
      ['F4', 8, 1], ['A4', 9, 1], ['C5', 10, 1], ['E5', 11, 1],
      ['D5', 12, 1], ['Bb4', 13, 0.5], ['A4', 13.5, 0.5], ['G4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['G2', 'D3', 'Bb3'], 0, 4], ['v-i', ['D3', 'A3', 'G3'], 4, 4],
      ['bVII-IV', ['F2', 'C3', 'E3'], 8, 4], ['v-i', ['D2', 'A2', 'G2'], 12, 4],
    ]),
  },
  {
    id: 'song_30_sunken_golden_realm_lullaby',
    titleZh: '《沉没黄金乡的摇篮曲》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['elven_gilded_harp', 'crystal_glockenspiel', 'bamboo_transverse_flute'],
    bpm: 82,
    timeSignature: [3, 4],
    modeScale: 'aeolian',
    keyRoot: 'C4',
    lyricsZh: '地底钟声沉旧梦，石柱苔深睡古王。',
    melodyNotes: buildMelodyTrack([
      ['C4', 0, 2], ['Eb4', 2, 1], ['G4', 3, 2], ['Ab4', 5, 1],
      ['G4', 6, 2], ['F4', 8, 1], ['Eb4', 9, 3],
      ['Ab4', 12, 2], ['C5', 14, 1], ['Bb4', 15, 2], ['G4', 17, 1],
      ['F4', 18, 1.5], ['Eb4', 19.5, 0.5], ['D4', 20, 1], ['C4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['C2', 'G2', 'Eb3'], 0, 6], ['iv-III', ['F2', 'C3', 'Eb3'], 6, 6],
      ['VI-VII', ['Ab2', 'Eb3', 'Bb2'], 12, 6], ['iv-V-i', ['F2', 'G2', 'C2'], 18, 6],
    ]),
  },
  {
    id: 'song_31_dark_river_lantern_shroom',
    titleZh: '《暗河提灯人与走路菇》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['crystal_glockenspiel', 'oak_lute', 'bamboo_transverse_flute'],
    bpm: 116,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'A4',
    lyricsZh: '荧光小伞啪嗒走，提灯照见暗河鱼。',
    melodyNotes: buildMelodyTrack([
      ['A4', 0, 0.5, 0.84, 'staccato'], ['C5', 0.5, 0.5, 0.84, 'staccato'], ['E5', 1, 1], ['D5', 2, 0.5], ['C5', 2.5, 0.5], ['B4', 3, 1],
      ['A4', 4, 0.5, 0.82, 'staccato'], ['B4', 4.5, 0.5, 0.82, 'staccato'], ['C5', 5, 1], ['E4', 6, 2],
      ['F#4', 8, 0.5], ['A4', 8.5, 0.5], ['D5', 9, 1], ['C5', 10, 0.5], ['B4', 10.5, 0.5], ['A4', 11, 1],
      ['G4', 12, 0.5], ['A4', 12.5, 0.5], ['B4', 13, 1], ['A4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['A2', 'E3', 'C4'], 0, 4], ['bVII-i', ['G2', 'D3', 'A3'], 4, 4],
      ['IV', ['D3', 'A3', 'F#4'], 8, 4], ['bVII-i', ['G2', 'E3', 'A2'], 12, 4],
    ]),
  },
  {
    id: 'song_32_cinder_crown_dawn_epic',
    titleZh: '《烬冠破晓叙事诗》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['brass_hunting_horn', 'elven_gilded_harp', 'oak_lute'],
    bpm: 118,
    timeSignature: [4, 4],
    modeScale: 'dorian',
    keyRoot: 'D4',
    lyricsZh: '灰烬重燃星火冠，长剑迎向破晓天！',
    melodyNotes: buildMelodyTrack([
      ['D4', 0, 1], ['A4', 1, 1], ['D5', 2, 1.5], ['C5', 3.5, 0.5],
      ['Bb4', 4, 1], ['A4', 5, 1], ['G4', 6, 1], ['A4', 7, 1],
      ['F4', 8, 1], ['A4', 9, 1], ['C5', 10, 1], ['D5', 11, 1],
      ['E5', 12, 1.5], ['F#5', 13.5, 0.5], ['D5', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i', ['D2', 'A2', 'F3'], 0, 4], ['VI-V', ['Bb1', 'F2', 'A2'], 4, 4],
      ['III-bVII', ['F2', 'C3', 'D3'], 8, 4], ['V-I-picardy', ['A2', 'E3', 'F#3', 'D4'], 12, 4],
    ]),
  },
  {
    id: 'song_33_six_strata_cauldron_steam',
    titleZh: '《地下六层铁锅香》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['oak_lute', 'pocket_silver_harmonica', 'sheepskin_tambourine'],
    bpm: 110,
    timeSignature: [6, 8],
    modeScale: 'ionian',
    keyRoot: 'C4',
    lyricsZh: '地热石灶炖岩蕈，一口浓汤忘惊险。',
    melodyNotes: buildMelodyTrack([
      ['G4', 0, 1], ['E4', 1, 0.5], ['C4', 1.5, 1.5], ['D4', 3, 1], ['E4', 4, 0.5], ['G4', 4.5, 1.5],
      ['A4', 6, 1.5], ['C5', 7.5, 1.5], ['G4', 9, 3],
      ['A4', 12, 1], ['G4', 13, 0.5], ['E4', 13.5, 1.5], ['F4', 15, 1], ['E4', 16, 0.5], ['D4', 16.5, 1.5],
      ['E4', 18, 1.5], ['D4', 19.5, 1.5], ['C4', 21, 3],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['C3', 'G3', 'E4'], 0, 6], ['IV-I', ['F2', 'C3', 'G3'], 6, 6],
      ['vi-ii', ['A2', 'E3', 'D3'], 12, 6], ['V-I', ['G2', 'D3', 'C3'], 18, 6],
    ]),
  },
  {
    id: 'song_34_star_crystal_cavern_chime',
    titleZh: '《星晶矿脉的回声》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['crystal_glockenspiel', 'elven_gilded_harp', 'bamboo_transverse_flute'],
    bpm: 86,
    timeSignature: [3, 4],
    modeScale: 'lydian',
    keyRoot: 'C5',
    lyricsZh: '幽蓝晶簇悬穹顶，水滴叮咚应星音。',
    melodyNotes: buildMelodyTrack([
      ['C5', 0, 1], ['G5', 1, 1], ['F#5', 2, 1], ['E5', 3, 2], ['D5', 5, 1],
      ['C5', 6, 1], ['B4', 7, 1], ['G4', 8, 1], ['A4', 9, 3],
      ['B4', 12, 1], ['D5', 13, 1], ['F#5', 14, 1], ['G5', 15, 2], ['E5', 17, 1],
      ['D5', 18, 1.5], ['B4', 19.5, 0.5], ['C5', 20, 4],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I-lyd', ['C3', 'G3', 'E4'], 0, 6], ['II-vi', ['D3', 'A3', 'E4'], 6, 6],
      ['II-V', ['D3', 'A3', 'G3'], 12, 6], ['V-I', ['G2', 'D3', 'C4'], 18, 6],
    ]),
  },
  {
    id: 'song_35_crimson_eclipse_watch',
    titleZh: '《绯红蚀日守夜歌》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['steppe_morin_khuur', 'pearwood_pipa', 'brass_hunting_horn'],
    bpm: 98,
    timeSignature: [4, 4],
    modeScale: 'aeolian',
    keyRoot: 'E4',
    lyricsZh: '黑日垂冕绯云暗，守望烽火照城垣。',
    melodyNotes: buildMelodyTrack([
      ['E4', 0, 1.5], ['F4', 1.5, 0.5], ['E4', 2, 1], ['B4', 3, 1],
      ['C5', 4, 1], ['B4', 5, 1], ['A4', 6, 2],
      ['G4', 8, 1], ['A4', 9, 0.5], ['B4', 9.5, 0.5], ['C5', 10, 1], ['G4', 11, 1],
      ['F4', 12, 1], ['D#4', 13, 1], ['E4', 14, 2, 0.9, 'tremolo'],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['i-bII', ['E2', 'B2', 'F2'], 0, 4], ['VI-iv', ['C2', 'G2', 'A2'], 4, 4],
      ['III-VI', ['G2', 'D3', 'C3'], 8, 4], ['bII-V-i', ['F2', 'B1', 'E2'], 12, 4],
    ]),
  },
  {
    id: 'song_36_old_guild_oak_table_oath',
    titleZh: '《老冒险者橡木桌誓言》',
    category: 'labyrinth_and_ancient_epics',
    recommendedInstruments: ['oak_lute', 'brass_hunting_horn', 'highland_plaid_bagpipe'],
    bpm: 106,
    timeSignature: [4, 4],
    modeScale: 'ionian',
    keyRoot: 'Bb3',
    lyricsZh: '刻痕长桌留旧酒，归来仍共此灯火。',
    melodyNotes: buildMelodyTrack([
      ['F4', 0, 1], ['Bb4', 1, 1], ['D5', 2, 1.5], ['C5', 3.5, 0.5],
      ['Bb4', 4, 1], ['G4', 5, 1], ['F4', 6, 2],
      ['Eb4', 8, 1], ['G4', 9, 1], ['Bb4', 10, 1], ['D5', 11, 1],
      ['C5', 12, 1], ['A4', 13, 1], ['Bb4', 14, 2],
    ]),
    bassChordTrack: buildBassChordTrack([
      ['I', ['Bb2', 'F3', 'D4'], 0, 4], ['vi-V', ['G2', 'D3', 'F3'], 4, 4],
      ['IV-I', ['Eb2', 'Bb2', 'D3'], 8, 4], ['V-I', ['F2', 'C3', 'Bb2'], 12, 4],
    ]),
  },
];

export const BARDIC_SONGS_36_REPERTOIRE = Object.freeze(
  RAW_BARDIC_SONGS_36.map((cfg) => Object.freeze(new BardicSongArchetypeBase(cfg)))
);

export const BARDIC_SONGS_BY_ID = Object.freeze(
  Object.fromEntries(BARDIC_SONGS_36_REPERTOIRE.map((song) => [song.id, song]))
);

export const BARDIC_SONG_IDS = Object.freeze(
  BARDIC_SONGS_36_REPERTOIRE.map((song) => song.id)
);

// ============================================================================
// 6B. V19 Pelagic Deck Sea-Shanty Ensemble Synergy & Island Tonewood Luthier Loop
// ============================================================================

export const SEA_SHANTY_DECK_INSTRUMENT_IDS_5 = Object.freeze([
  'sailor_button_accordion',
  'bamboo_transverse_flute',
  'tavern_spruce_fiddle',
  'brass_hunting_horn',
  'sheepskin_tambourine',
]);

const SEA_SHANTY_DECK_INSTRUMENT_SET = new Set(SEA_SHANTY_DECK_INSTRUMENT_IDS_5);

export const SEA_SHANTY_SONG_IDS_8 = Object.freeze(
  BARDIC_SONGS_36_REPERTOIRE
    .filter((s) => s.category === 'maritime_sea_shanties')
    .map((s) => s.id)
);

export const SEA_SHANTY_NAUTICAL_PROFILES_8 = Object.freeze({
  song_11_haul_the_staysail: Object.freeze({
    songId: 'song_11_haul_the_staysail',
    titleZh: '《拉紧三角帆！》',
    primaryDeckInstruments: Object.freeze(['sailor_button_accordion', 'tavern_spruce_fiddle', 'sheepskin_tambourine']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.05,
    seagullEscortChance: 0.68,
    leapingDolphinPodChance: 0.54,
    baleenWhaleSpoutChance: 0.36,
    bowPetTailWagHz: 3.4,
    shantyCalloutZh: '手风琴与船歌拍点合一，主帆索具迎风绷紧，掌舵转向与劈浪稳度同步提升！',
  }),
  song_12_whitegull_lighthouse_pa: Object.freeze({
    songId: 'song_12_whitegull_lighthouse_pa',
    titleZh: '《白鸥湾的灯塔老爹》',
    primaryDeckInstruments: Object.freeze(['sailor_button_accordion', 'bamboo_transverse_flute', 'pocket_silver_harmonica']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.04,
    seagullEscortChance: 0.86,
    leapingDolphinPodChance: 0.42,
    baleenWhaleSpoutChance: 0.32,
    bowPetTailWagHz: 2.8,
    shantyCalloutZh: '温暖悠扬的灯塔船歌掠过白浪，近海白鸥群顺着琴音盘旋伴飞于主桅两侧！',
  }),
  song_13_leviathan_south_sea_leap: Object.freeze({
    songId: 'song_13_leviathan_south_sea_leap',
    titleZh: '《巨鲸跃出南洋面》',
    primaryDeckInstruments: Object.freeze(['brass_hunting_horn', 'sailor_button_accordion', 'bamboo_transverse_flute']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.05,
    seagullEscortChance: 0.52,
    leapingDolphinPodChance: 0.58,
    baleenWhaleSpoutChance: 0.84,
    bowPetTailWagHz: 3.2,
    shantyCalloutZh: '浑厚铜号与风箱低音穿透四层海面，远处温和须鲸浮出碧波喷起晶莹水柱共鸣！',
  }),
  song_14_rum_and_compass_needle: Object.freeze({
    songId: 'song_14_rum_and_compass_needle',
    titleZh: '《朗姆酒与罗盘针》',
    primaryDeckInstruments: Object.freeze(['tavern_spruce_fiddle', 'sailor_button_accordion', 'sheepskin_tambourine']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.05,
    seagullEscortChance: 0.64,
    leapingDolphinPodChance: 0.72,
    baleenWhaleSpoutChance: 0.34,
    bowPetTailWagHz: 3.8,
    shantyCalloutZh: '轻快跳弓与手鼓铜钹敲响甲板节拍，船首浪花间跃出成对海豚逐浪同行！',
  }),
  song_15_weigh_anchor_at_dawn: Object.freeze({
    songId: 'song_15_weigh_anchor_at_dawn',
    titleZh: '《破晓起锚向东洋》',
    primaryDeckInstruments: Object.freeze(['brass_hunting_horn', 'sailor_button_accordion', 'sheepskin_tambourine']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.05,
    seagullEscortChance: 0.74,
    leapingDolphinPodChance: 0.50,
    baleenWhaleSpoutChance: 0.42,
    bowPetTailWagHz: 3.3,
    shantyCalloutZh: '破晓号角振奋全船士气，操舵手借着号子稳稳压住横涌浪头！',
  }),
  song_16_coral_reef_mermaid_mist: Object.freeze({
    songId: 'song_16_coral_reef_mermaid_mist',
    titleZh: '《珊瑚礁上的雾中歌声》',
    primaryDeckInstruments: Object.freeze(['bamboo_transverse_flute', 'elven_gilded_harp', 'tavern_spruce_fiddle']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.04,
    seagullEscortChance: 0.62,
    leapingDolphinPodChance: 0.68,
    baleenWhaleSpoutChance: 0.64,
    bowPetTailWagHz: 2.6,
    shantyCalloutZh: '清越竹笛在薄雾海面回荡，浅礁海豚与远海须鲸循声浮游伴航！',
  }),
  song_17_salt_crust_on_the_rigging: Object.freeze({
    songId: 'song_17_salt_crust_on_the_rigging',
    titleZh: '《缆绳结满白盐霜》',
    primaryDeckInstruments: Object.freeze(['tavern_spruce_fiddle', 'sailor_button_accordion', 'brass_hunting_horn']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.05,
    seagullEscortChance: 0.58,
    leapingDolphinPodChance: 0.46,
    baleenWhaleSpoutChance: 0.44,
    bowPetTailWagHz: 3.6,
    shantyCalloutZh: '顶风破浪的激昂船歌稳住船身横摇，逆浪转向依旧干净利落！',
  }),
  song_18_harbor_lights_homeward: Object.freeze({
    songId: 'song_18_harbor_lights_homeward',
    titleZh: '《归航望见港湾灯》',
    primaryDeckInstruments: Object.freeze(['sailor_button_accordion', 'bamboo_transverse_flute', 'oak_lute']),
    helmTurnResponsivenessBonus: 0.12,
    crossSwellStabilityBonus: 0.12,
    sailTrimCadenceSpeedBonus: 0.04,
    seagullEscortChance: 0.82,
    leapingDolphinPodChance: 0.52,
    baleenWhaleSpoutChance: 0.38,
    bowPetTailWagHz: 2.9,
    shantyCalloutZh: '归航晚风里的温情船歌引来港湾白鸥伴飞，船头随行小宠欢快摇尾眺望灯火！',
  }),
});

/**
 * Pelagic Offshore Island Rare Luthier Materials -> Mainland Celestial Luthier Workshop Upgrades.
 * Connects `island_01_cliff_lighthouse_islet` (3-year sea-wind seasoned spruce soundboard),
 * `island_07_mist_elven_astrolabe_ruins` (astral silver string filament), and
 * `island_08_whaler_driftwood_supply_cay` (seasoned whalebone bridge blank) directly to the 5 Luthier Shops.
 */
export const LUTHIER_PELAGIC_TONEWOOD_CATALOG = Object.freeze({
  pelagic_wind_seasoned_spruce_soundboard: Object.freeze({
    materialId: 'pelagic_wind_seasoned_spruce_soundboard',
    nameZh: '三年海风风干云杉音板木',
    sourceIslandId: 'island_01_cliff_lighthouse_islet',
    compatibleInstruments: Object.freeze([
      'tavern_spruce_fiddle',
      'oak_lute',
      'sailor_button_accordion',
      'elven_gilded_harp',
      'pearwood_pipa',
    ]),
    craftFeeGold: 28,
    harmonicWarmthGainMul: 1.12,
    marineFaunaResonanceBonus: 0.08,
    buskingRadiusBonusM: 1.0,
    upgradeTitleZh: '海风陈化云杉高共鸣音板',
  }),
  seasoned_whalebone_bridge_blank: Object.freeze({
    materialId: 'seasoned_whalebone_bridge_blank',
    nameZh: '海风陈化鲸骨琴码坯料',
    sourceIslandId: 'island_08_whaler_driftwood_supply_cay',
    compatibleInstruments: Object.freeze([
      'tavern_spruce_fiddle',
      'steppe_morin_khuur',
      'oak_lute',
      'pearwood_pipa',
    ]),
    craftFeeGold: 22,
    harmonicWarmthGainMul: 1.08,
    marineFaunaResonanceBonus: 0.06,
    buskingRadiusBonusM: 0.6,
    upgradeTitleZh: '远洋白鲸骨透音琴码',
  }),
  elven_astral_silver_string_filament: Object.freeze({
    materialId: 'elven_astral_silver_string_filament',
    nameZh: '古精灵星辉银弦共鸣晶丝',
    sourceIslandId: 'island_07_mist_elven_astrolabe_ruins',
    compatibleInstruments: Object.freeze([
      'elven_gilded_harp',
      'tavern_spruce_fiddle',
      'oak_lute',
      'crystal_glockenspiel',
    ]),
    craftFeeGold: 36,
    harmonicWarmthGainMul: 1.14,
    marineFaunaResonanceBonus: 0.10,
    buskingRadiusBonusM: 1.2,
    upgradeTitleZh: '星盘月华秘银琴弦',
  }),
});

/**
 * Evaluates bounded shipboard sea-shanty performance & co-op crew ensemble resonance.
 * Guarantees strict anti-bloat physical bounds (`+12%` nominal helm & wave-stability boost,
 * hard-clamped `<= +15%` even with multi-crew ensemble, `0 NaN`, and `0` supersonic speed bloat).
 */
export function evaluateBardicSeaShantyDeckResonance(context = {}) {
  const rawPerformers = Array.isArray(context.performers) && context.performers.length > 0
    ? context.performers
    : (context.songId || context.instrumentId)
      ? [{
          actorId: context.actorId || 'player',
          songId: context.songId,
          instrumentId: context.instrumentId,
          hasPelagicSpruceUpgrade: Boolean(context.hasPelagicSpruceUpgrade),
        }]
      : [];

  const validShantyPerformers = [];
  const usedDeckInstruments = new Set();
  let primaryProfile = null;
  let primarySong = null;
  let tonewoodFaunaBonus = 0;

  for (let i = 0; i < rawPerformers.length; i++) {
    const p = rawPerformers[i];
    if (!p) continue;
    const song = BARDIC_SONGS_BY_ID[p.songId] || null;
    const inst = MUSICAL_INSTRUMENTS_BY_ID[p.instrumentId] || null;
    if (!song || song.category !== 'maritime_sea_shanties') continue;
    const profile = SEA_SHANTY_NAUTICAL_PROFILES_8[song.id];
    if (!profile) continue;

    const instId = inst ? inst.id : 'sailor_button_accordion';
    const isFeaturedDeckInstrument =
      SEA_SHANTY_DECK_INSTRUMENT_SET.has(instId) ||
      profile.primaryDeckInstruments.includes(instId);

    validShantyPerformers.push({
      actorId: String(p.actorId || `crew_${i + 1}`),
      songId: song.id,
      instrumentId: instId,
      isFeaturedDeckInstrument,
    });
    if (isFeaturedDeckInstrument) {
      usedDeckInstruments.add(instId);
    }
    if (p.hasPelagicSpruceUpgrade) {
      tonewoodFaunaBonus = Math.max(tonewoodFaunaBonus, 0.08);
    }
    if (!primaryProfile) {
      primaryProfile = profile;
      primarySong = song;
    }
  }

  if (!primaryProfile || validShantyPerformers.length === 0) {
    return Object.freeze({
      active: false,
      songId: null,
      songTitleZh: null,
      ensemblePerformerCount: 0,
      featuredDeckInstrumentMatched: false,
      helmTurnResponsivenessBonus: 0,
      turnRateMultiplier: 1.0,
      crossSwellStabilityBonus: 0,
      waveRollDampingMultiplier: 1.0,
      sailTrimSpeedMultiplier: 1.0,
      seagullFlockAttracted: false,
      leapingDolphinPodAttracted: false,
      baleenWhaleSpoutAttracted: false,
      bowPetReaction: null,
      calloutZh: '',
    });
  }

  const hasFeaturedInst = usedDeckInstruments.size > 0;
  const coOpHarmonyExtra = clampFinite((usedDeckInstruments.size - 1) * 0.015, 0, 0.03, 0);
  const baseHelmBonus = hasFeaturedInst ? primaryProfile.helmTurnResponsivenessBonus : 0.08;
  const baseWaveBonus = hasFeaturedInst ? primaryProfile.crossSwellStabilityBonus : 0.08;

  // Strictly bounded: +12% solo featured deck instrument (max +15% in multi-instrument co-op duet/quartet)
  const helmBonus = Number(clampFinite(baseHelmBonus + coOpHarmonyExtra, 0, 0.15, 0.12).toFixed(4));
  const waveBonus = Number(clampFinite(baseWaveBonus + coOpHarmonyExtra, 0, 0.15, 0.12).toFixed(4));
  // Strictly keep forward cruise speed unbloated (1.0x); deck shanty focuses on +12% helm steering & wave stability!
  const trimSpeedBonus = 0.0;

  const seedBase = hashSeedString32(
    `${primarySong.id}:${[...usedDeckInstruments].join(',')}:${Math.floor(Number(context.voyageSeedBucket) || 0)}`
  );
  const rollGull = deterministicRoll01(seedBase ^ 0x9e3779b9);
  const rollDolphin = deterministicRoll01(seedBase ^ 0x85ebca6b);
  const rollWhale = deterministicRoll01(seedBase ^ 0xc2b2ae35);

  const gullChance = clampFinite(primaryProfile.seagullEscortChance + tonewoodFaunaBonus + coOpHarmonyExtra, 0, 0.96, 0.68);
  const dolphinChance = clampFinite(primaryProfile.leapingDolphinPodChance + tonewoodFaunaBonus + coOpHarmonyExtra, 0, 0.94, 0.52);
  const whaleChance = clampFinite(primaryProfile.baleenWhaleSpoutChance + tonewoodFaunaBonus + coOpHarmonyExtra * 1.2, 0, 0.95, 0.38);

  const seagullFlockAttracted = rollGull <= gullChance;
  const leapingDolphinPodAttracted = rollDolphin <= dolphinChance;
  const baleenWhaleSpoutAttracted = rollWhale <= whaleChance;

  const petId = context.bowPetSpeciesId ? String(context.bowPetSpeciesId) : null;
  const elapsedSec = clampFinite(context.elapsedSec ?? 0, 0, 1e7, 0);
  const wagHz = clampFinite(primaryProfile.bowPetTailWagHz, 1.5, 5.0, 3.2);
  const tailWagAngleRad = Number((Math.sin(elapsedSec * wagHz * Math.PI * 2.0) * 0.46).toFixed(4));
  const earPerkPitchRad = Number((0.18 + Math.abs(Math.cos(elapsedSec * wagHz * Math.PI)) * 0.12).toFixed(4));

  const bowPetReaction = petId
    ? Object.freeze({
        petSpeciesId: petId,
        stationId: 'prow_pet_perch',
        poseId: 'prow_joyful_tail_wag_and_ear_perk',
        tailWagHz: wagHz,
        tailWagAngleRad,
        earPerkPitchRad,
        barkOrChirpOnChorusBeat: true,
        narrativeCueZh: '立于船首眺望位的随行小宠迎着咸湿海风竖起耳朵，踏着船歌节拍欢快摇动尾巴！',
      })
    : null;

  return Object.freeze({
    active: true,
    songId: primarySong.id,
    songTitleZh: primarySong.titleZh,
    bpm: primarySong.bpm,
    lyricsZh: primarySong.lyricsZh,
    ensemblePerformerCount: validShantyPerformers.length,
    featuredDeckInstrumentMatched: hasFeaturedInst,
    activeInstrumentIds: Object.freeze([...usedDeckInstruments]),
    helmTurnResponsivenessBonus: helmBonus,
    turnRateMultiplier: Number((1.0 + helmBonus).toFixed(4)),
    crossSwellStabilityBonus: waveBonus,
    waveRollDampingMultiplier: Number((1.0 - waveBonus).toFixed(4)),
    sailTrimSpeedMultiplier: Number((1.0 + trimSpeedBonus).toFixed(4)),
    seagullFlockAttracted,
    leapingDolphinPodAttracted,
    baleenWhaleSpoutAttracted,
    bowPetReaction,
    calloutZh: primaryProfile.shantyCalloutZh,
  });
}

// ============================================================================
// 7. Three-Octave Free-Play Keyboard Layout (Low / Mid / High Octaves + Chords)
// ============================================================================

export const FREE_PLAY_THREE_OCTAVE_KEYMAP = Object.freeze({
  // Low Octave (C3 .. B3 -> MIDI 48 .. 59)
  KeyZ: Object.freeze({ midi: 48, note: 'C3', octaveBand: 'low' }),
  KeyX: Object.freeze({ midi: 50, note: 'D3', octaveBand: 'low' }),
  KeyC: Object.freeze({ midi: 52, note: 'E3', octaveBand: 'low' }),
  KeyV: Object.freeze({ midi: 53, note: 'F3', octaveBand: 'low' }),
  KeyB: Object.freeze({ midi: 55, note: 'G3', octaveBand: 'low' }),
  KeyN: Object.freeze({ midi: 57, note: 'A3', octaveBand: 'low' }),
  KeyM: Object.freeze({ midi: 59, note: 'B3', octaveBand: 'low' }),

  // Mid Octave (C4 .. C5 -> MIDI 60 .. 72)
  KeyA: Object.freeze({ midi: 60, note: 'C4', octaveBand: 'mid' }),
  KeyS: Object.freeze({ midi: 62, note: 'D4', octaveBand: 'mid' }),
  KeyD: Object.freeze({ midi: 64, note: 'E4', octaveBand: 'mid' }),
  KeyF: Object.freeze({ midi: 65, note: 'F4', octaveBand: 'mid' }),
  KeyG: Object.freeze({ midi: 67, note: 'G4', octaveBand: 'mid' }),
  KeyH: Object.freeze({ midi: 69, note: 'A4', octaveBand: 'mid' }),
  KeyJ: Object.freeze({ midi: 71, note: 'B4', octaveBand: 'mid' }),
  KeyK: Object.freeze({ midi: 72, note: 'C5', octaveBand: 'mid' }),

  // High Octave (C5 .. C6 -> MIDI 72 .. 84)
  KeyQ: Object.freeze({ midi: 72, note: 'C5', octaveBand: 'high' }),
  KeyW: Object.freeze({ midi: 74, note: 'D5', octaveBand: 'high' }),
  KeyE: Object.freeze({ midi: 76, note: 'E5', octaveBand: 'high' }),
  KeyR: Object.freeze({ midi: 77, note: 'F5', octaveBand: 'high' }),
  KeyT: Object.freeze({ midi: 79, note: 'G5', octaveBand: 'high' }),
  KeyY: Object.freeze({ midi: 81, note: 'A5', octaveBand: 'high' }),
  KeyU: Object.freeze({ midi: 83, note: 'B5', octaveBand: 'high' }),
  KeyI: Object.freeze({ midi: 84, note: 'C6', octaveBand: 'high' }),

  // Number-row direct 1..8 scale degree shortcuts (shifted by active octaveShift)
  Digit1: Object.freeze({ midi: 60, note: 'C4', octaveBand: 'number_degree', degree: 1 }),
  Digit2: Object.freeze({ midi: 62, note: 'D4', octaveBand: 'number_degree', degree: 2 }),
  Digit3: Object.freeze({ midi: 64, note: 'E4', octaveBand: 'number_degree', degree: 3 }),
  Digit4: Object.freeze({ midi: 65, note: 'F4', octaveBand: 'number_degree', degree: 4 }),
  Digit5: Object.freeze({ midi: 67, note: 'G4', octaveBand: 'number_degree', degree: 5 }),
  Digit6: Object.freeze({ midi: 69, note: 'A4', octaveBand: 'number_degree', degree: 6 }),
  Digit7: Object.freeze({ midi: 71, note: 'B4', octaveBand: 'number_degree', degree: 7 }),
  Digit8: Object.freeze({ midi: 72, note: 'C5', octaveBand: 'number_degree', degree: 8 }),
});

export const FREE_PLAY_CHORD_PRESETS = Object.freeze({
  I: Object.freeze([60, 64, 67]),
  ii: Object.freeze([62, 65, 69]),
  iii: Object.freeze([64, 67, 71]),
  IV: Object.freeze([65, 69, 72]),
  V: Object.freeze([67, 71, 74]),
  vi: Object.freeze([57, 60, 64]),
});

function normalizeKeyBindingCode(keyInput) {
  if (!keyInput) return '';
  if (typeof keyInput === 'object') {
    if (keyInput.code && FREE_PLAY_THREE_OCTAVE_KEYMAP[keyInput.code]) {
      return String(keyInput.code);
    }
    keyInput = keyInput.key || '';
  }
  const raw = String(keyInput).trim();
  if (FREE_PLAY_THREE_OCTAVE_KEYMAP[raw]) return raw;
  if (/^[a-zA-Z]$/.test(raw)) return `Key${raw.toUpperCase()}`;
  if (/^[1-8]$/.test(raw)) return `Digit${raw}`;
  return raw;
}

// ============================================================================
// 8. 3D Performer & Instrument Pose Animator
// ============================================================================

export function animatePerformerAndInstrument3D(actorRig3D, instrumentMesh3D, elapsedSec, bpm = 120) {
  const t = Number.isFinite(Number(elapsedSec)) ? Number(elapsedSec) : 0;
  const beatHz = clampFinite(bpm, 60, 180, 120) / 60.0;
  const phase = t * beatHz * Math.PI * 2.0;

  if (actorRig3D && actorRig3D.rotation) {
    actorRig3D.rotation.z = Math.sin(phase * 0.5) * 0.045;
  }
  if (!instrumentMesh3D) return;

  const instId = instrumentMesh3D.userData?.instrumentId || 'oak_lute';
  const parts = instrumentMesh3D.userData?.subParts || {};

  // Subtle breathing/rhythmic sway on body
  if (parts.bodyGroup) {
    parts.bodyGroup.rotation.z = Math.sin(phase * 0.5) * 0.035;
    if (instId === 'sheepskin_tambourine') {
      parts.bodyGroup.rotation.x = Math.sin(phase * 2.0) * 0.22;
      parts.bodyGroup.position.y = Math.abs(Math.sin(phase)) * 0.025;
    } else if (instId === 'sailor_button_accordion') {
      parts.bodyGroup.scale.x = 1.0 + Math.sin(phase * 0.5) * 0.075;
    }
  }

  // Articulated bow sawing back-and-forth across morin khuur or tavern fiddle strings
  if (parts.bowGroup) {
    parts.bowGroup.position.x = 0.07 + Math.sin(phase) * 0.065;
    parts.bowGroup.rotation.y = Math.cos(phase) * 0.08;
  }

  // Articulated dual crystal mallets alternating strikes on star-crystal glockenspiel
  if (parts.malletLeft && parts.malletRight) {
    parts.malletLeft.rotation.x = -1.18 + Math.max(0, Math.sin(phase)) * 0.34;
    parts.malletRight.rotation.x = -1.18 + Math.max(0, -Math.sin(phase)) * 0.34;
  }
}

// ============================================================================
// 9. Live Bardic Performance, Busking Crowd AI & Resident Tavern Bard Director
// ============================================================================

const SHICHEN_REPERTOIRE_ROTATION = Object.freeze({
  morning: Object.freeze([
    'song_04_bakery_morning_hearth',
    'song_15_weigh_anchor_at_dawn',
    'song_22_alpine_shepherd_flute',
    'song_21_spring_sakura_traveler',
    'song_25_bamboo_brook_tea_smoke',
  ]),
  afternoon: Object.freeze([
    'song_01_millwheel_waltz',
    'song_07_peddler_rattling_bell',
    'song_11_haul_the_staysail',
    'song_20_chile_steppe_horse_song',
    'song_24_golden_wheat_wind_wave',
    'song_26_highland_heather_march',
  ]),
  evening_tavern: Object.freeze([
    'song_02_three_mugs_dark_rye',
    'song_05_landlady_red_apron',
    'song_09_lantern_bridge_nightfair',
    'song_10_roast_goose_golden_crust',
    'song_14_rum_and_compass_needle',
    'song_29_golden_ladle_exiled_chef',
    'song_33_six_strata_cauldron_steam',
  ]),
  late_night_epic: Object.freeze([
    'song_18_harbor_lights_homeward',
    'song_19_emerald_bough_moon_harp',
    'song_23_northern_pine_snowfall',
    'song_28_border_watchfire_homesick',
    'song_30_sunken_golden_realm_lullaby',
    'song_32_cinder_crown_dawn_epic',
    'song_34_star_crystal_cavern_chime',
    'song_36_old_guild_oak_table_oath',
  ]),
});

export class BardicPerformanceDirector3D {
  constructor(options = {}) {
    this.audioBridge =
      options.audioBridge instanceof InstrumentAudioBridge
        ? options.audioBridge
        : options.synthesizer?.audioBridge instanceof InstrumentAudioBridge
          ? options.synthesizer.audioBridge
          : new InstrumentAudioBridge({
              busId: options.busId || INSTRUMENT_AUDIO_BUS_ID,
              audioService: options.audioService || null,
              audioContext: options.audioContext || null,
              volume: options.masterVolume ?? 0.58,
              allowGlobalAudioContextFallback: options.allowGlobalAudioContextFallback === true,
            });
    this.synth =
      options.synthesizer ||
      new WebAudioPhysicalInstrumentSynthesizer({
        audioBridge: this.audioBridge,
        audioService: options.audioService || null,
        audioContext: options.audioContext || null,
        masterVolume: options.masterVolume ?? 0.58,
        allowGlobalAudioContextFallback: options.allowGlobalAudioContextFallback === true,
      });
    if (this.synth && !(this.synth.audioBridge instanceof InstrumentAudioBridge)) {
      this.synth.audioBridge = this.audioBridge;
    }
    this.hiddenAffinityEngine = options.hiddenAffinityEngine || null;
    this.onBroadcastEnsemblePacket =
      typeof options.onBroadcastEnsemblePacket === 'function'
        ? options.onBroadcastEnsemblePacket
        : null;
    this.sceneRoot = options.sceneRoot || null;

    // Player & actor musical state
    this.ownedInstrumentIds = new Set(options.initialOwnedInstruments || ['oak_lute']);
    this.equippedByActorId = new Map();
    this.activeSessionsByActorId = new Map();
    this.freePlayOctaveShift = 0; // -1, 0, +1 octave shift for number keys

    // Strict anti-farming busking ledger (keyed by dayIndex)
    this._dailyGlobalTipLedger = new Map(); // dayIndex -> coinsEarned
    this._dailySettlementTipLedger = new Map(); // `${dayIndex}:${settlementId}` -> coinsEarned
    this._dailyAffinityRecordedPairs = new Set(); // `${dayIndex}:${npcId}`
    this.upgradedInstrumentResonanceById = new Map(); // instrumentId -> pelagic tonewood upgrade record
  }

  /**
   * Purchases one of the 12 instruments from a Royal Capital / Grand City 【天籁乐器坊】
   * or wandering master minstrel, respecting organic merchant rounding when available.
   */
  purchaseInstrument(instrumentId, context = {}) {
    const inst = MUSICAL_INSTRUMENTS_BY_ID[instrumentId];
    if (!inst) {
      return { purchased: false, reasonZh: '坊间并无此种乐器图谱。' };
    }
    if (this.ownedInstrumentIds.has(inst.id)) {
      return {
        purchased: false,
        alreadyOwned: true,
        instrumentId: inst.id,
        reasonZh: `行囊中已备有一件${inst.titleZh}。`,
      };
    }

    const shopId = String(context.shopId || 'royal_capital_celestial_luthier');
    const shop =
      CELESTIAL_LUTHIER_SHOPS_CATALOG[shopId] ||
      CELESTIAL_LUTHIER_SHOPS_CATALOG.royal_capital_celestial_luthier;
    if (!shop.stockedInstrumentIds.includes(inst.id)) {
      return {
        purchased: false,
        instrumentId: inst.id,
        reasonZh: `${shop.shopNameZh}今日未陈列${inst.titleZh}，可前往王都总号或寻访专精琴师。`,
      };
    }

    let finalGoldCost = inst.priceGold;
    let merchantLineZh = `${shop.masterNameZh}试拨了一下音准，将调好弦的${inst.titleZh}递到你手中。`;
    const purseGold = Number.isFinite(Number(context.playerGold))
      ? Math.max(0, Math.floor(Number(context.playerGold)))
      : Infinity;

    if (
      this.hiddenAffinityEngine &&
      typeof this.hiddenAffinityEngine.settleOrganicMerchantQuote === 'function'
    ) {
      const quote = this.hiddenAffinityEngine.settleOrganicMerchantQuote(
        shop.masterNpcId,
        inst.priceGold,
        purseGold,
        { npcNameZh: shop.masterNameZh }
      );
      if (quote && quote.canTransact === false) {
        return {
          purchased: false,
          instrumentId: inst.id,
          reasonZh: quote.cashierLineZh || `${shop.masterNameZh}摇头收起了琴匣。`,
        };
      }
      if (quote && Number.isFinite(Number(quote.quotedGoldCoins))) {
        finalGoldCost = quote.quotedGoldCoins;
        if (quote.cashierLineZh) merchantLineZh = quote.cashierLineZh;
      }
    } else if (purseGold < finalGoldCost) {
      return {
        purchased: false,
        instrumentId: inst.id,
        requiredGold: finalGoldCost,
        reasonZh: `盘缠尚差几枚金币，暂不够迎回这把${inst.titleZh}。`,
      };
    }

    this.ownedInstrumentIds.add(inst.id);
    return {
      purchased: true,
      instrumentId: inst.id,
      titleZh: inst.titleZh,
      shopId: shop.shopId,
      shopNameZh: shop.shopNameZh,
      paidGold: finalGoldCost,
      remainingGold: Number.isFinite(purseGold) ? Math.max(0, purseGold - finalGoldCost) : null,
      merchantLineZh,
    };
  }

  /**
   * Equips an instrument onto a player or NPC actor in either `'in_hand_playing'`
   * or `'back_holstered'` mode and returns the 0.016m micro-voxel 3D mesh group.
   */
  _applySingleAuthoritySocketTransform(mesh3D, inst, profile, carryMode, targetSocket, actorRig3D) {
    // Build at identity local pivot first, then apply ONE authoritative rigid offset relative to targetSocket.
    // To eliminate shear under non-uniform parent scaling (S_p * R != R * S_p), mesh3D stays unrotated (R = I)
    // with inverse scale (1/sx, 1/sy, 1/sz) so S_p * S_p^-1 = I, and an inner rigidOrientationPivot carries R!
    const isDedicatedHandOrBackSocket =
      Boolean(targetSocket && actorRig3D && targetSocket !== actorRig3D) ||
      Boolean(targetSocket?.userData?.isCanonicalSocket);

    let rotPivot = mesh3D.userData.rigidOrientationPivot;
    if (!rotPivot) {
      rotPivot = new THREE.Group();
      rotPivot.name = `${inst.id}_rigid_orientation_pivot`;
      const existingChildren = [...mesh3D.children];
      for (const ch of existingChildren) {
        mesh3D.remove(ch);
        rotPivot.add(ch);
      }
      mesh3D.add(rotPivot);
      mesh3D.userData.rigidOrientationPivot = rotPivot;
    }

    let pos;
    let eul;
    if (carryMode === 'back_holstered') {
      const xf = inst.backCarryTransform;
      pos = isDedicatedHandOrBackSocket ? { x: 0, y: 0, z: -0.04 } : xf.offset;
      eul = xf.rotationEuler;
    } else if (isDedicatedHandOrBackSocket) {
      pos = {
        x: -profile.primaryGripLocalPos.x,
        y: -profile.primaryGripLocalPos.y,
        z: -profile.primaryGripLocalPos.z,
      };
      eul = profile.socketLocalEuler;
    } else {
      pos = profile.socketLocalPos;
      eul = profile.socketLocalEuler;
    }

    let sx = 1;
    let sy = 1;
    let sz = 1;
    if (targetSocket) {
      if (typeof targetSocket.updateMatrixWorld === 'function') {
        targetSocket.updateMatrixWorld(true);
      }
      const ws = new THREE.Vector3(1, 1, 1);
      if (typeof targetSocket.getWorldScale === 'function') {
        targetSocket.getWorldScale(ws);
        sx = Math.abs(ws.x) > 1e-4 ? ws.x : 1;
        sy = Math.abs(ws.y) > 1e-4 ? ws.y : 1;
        sz = Math.abs(ws.z) > 1e-4 ? ws.z : 1;
      }
    }

    mesh3D.position.set(pos.x / sx, pos.y / sy, pos.z / sz);
    mesh3D.rotation.set(0, 0, 0);
    mesh3D.scale.set(1 / sx, 1 / sy, 1 / sz);
    rotPivot.rotation.set(eul.x, eul.y, eul.z);
    rotPivot.scale.set(1, 1, 1);
  }

  equipInstrument(actorId, instrumentId, options = {}) {
    const id = String(actorId || 'player');
    const resolvedId = resolveInstrumentId(instrumentId) || 'oak_lute';
    const inst = MUSICAL_INSTRUMENTS_BY_ID[resolvedId] || MUSICAL_INSTRUMENTS_BY_ID.oak_lute;
    const profile = INSTRUMENT_SOCKET_PROFILES[inst.id] || INSTRUMENT_SOCKET_PROFILES.oak_lute;
    const carryMode = options.carryMode === 'back_holstered' ? 'back_holstered' : 'in_hand_playing';

    // Cleanly detach and dispose any previous instrument mesh on this actor first
    this.unequipInstrument(id);

    // Build with applySocketTransform: false so we apply the single authoritative rigid socket transform ONCE
    const mesh3D = buildMusicalInstrumentVoxelMesh3D(inst.id, {
      carryMode,
      applySocketTransform: false,
    });
    mesh3D.userData.socketProfile = profile;
    mesh3D.userData.singleAuthoritySocket = true;

    const actorRig3D = options.actorRig3D || null;
    const targetSocket =
      carryMode === 'back_holstered'
        ? options.backSocket3D || actorRig3D?.userData?.rig?.torsoMesh || actorRig3D
        : options.instrumentSocket3D ||
          options.chestSocket3D ||
          options.handSocket3D ||
          actorRig3D?.userData?.rig?.torsoMesh ||
          actorRig3D;

    this._applySingleAuthoritySocketTransform(
      mesh3D,
      inst,
      profile,
      carryMode,
      targetSocket,
      actorRig3D
    );

    if (targetSocket && typeof targetSocket.add === 'function') {
      targetSocket.add(mesh3D);
    }

    const state = {
      actorId: id,
      instrumentId: inst.id,
      canonicalActionId: profile.canonicalActionId,
      carryMode,
      mesh3D,
      targetSocket: targetSocket || null,
      actorRig3D,
      actorController: options.actorController || null,
      isTemporaryPerformanceProp: Boolean(options.temporaryPerformanceProp),
    };
    if (actorRig3D?.userData?.rig) {
      actorRig3D.userData.rig.v19MountedInstrumentState = state;
    }
    this.equippedByActorId.set(id, state);
    return state;
  }

  unequipInstrument(actorId, options = {}) {
    const id = String(actorId || 'player');
    const prev = this.equippedByActorId.get(id);
    if (!prev) return false;
    if (prev.actorRig3D?.userData?.rig?.v19MountedInstrumentState === prev) {
      prev.actorRig3D.userData.rig.v19MountedInstrumentState = null;
    }
    if (options.disposeGeometry !== false) {
      disposeInstrumentObject3D(prev.mesh3D);
    } else if (prev.mesh3D?.parent && typeof prev.mesh3D.parent.remove === 'function') {
      prev.mesh3D.parent.remove(prev.mesh3D);
    }
    this.equippedByActorId.delete(id);
    return true;
  }

  setInstrumentCarryMode(actorId, carryMode) {
    const state = this.equippedByActorId.get(String(actorId || 'player'));
    if (!state) return null;
    const inst = MUSICAL_INSTRUMENTS_BY_ID[state.instrumentId];
    const profile = INSTRUMENT_SOCKET_PROFILES[inst.id] || INSTRUMENT_SOCKET_PROFILES.oak_lute;
    const mode = carryMode === 'back_holstered' ? 'back_holstered' : 'in_hand_playing';
    state.carryMode = mode;
    state.mesh3D.userData.carryMode = mode;
    this._applySingleAuthoritySocketTransform(
      state.mesh3D,
      inst,
      profile,
      mode,
      state.targetSocket,
      state.actorRig3D
    );
    return state;
  }

  createPerformanceInteractionSocket(instrumentId = 'oak_lute', options = {}) {
    const resolvedId = resolveInstrumentId(instrumentId) || 'oak_lute';
    const profile = INSTRUMENT_SOCKET_PROFILES[resolvedId] || INSTRUMENT_SOCKET_PROFILES.oak_lute;
    const entityId = String(options.entityId || `bard_station_${resolvedId}`);
    return createInteractionSocket({
      id: `${entityId}:InstrumentSocket`,
      entityId,
      kind: INTERACTION_KINDS.BARDIC_INSTRUMENT,
      floorId: Number.isInteger(options.floorId) ? options.floorId : 0,
      actionId: profile.canonicalActionId,
      actorAnchor: 'feet',
      approachLocal: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
      contactLocal: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
      exitLocal: composeRigidMat4({ x: 0, y: 0, z: 0 }, quatFromYaw(0)),
    });
  }

  // --------------------------------------------------------------------------
  // Free-Play 3-Octave Real-Time Input & Co-op Multiplayer Note Packet Sync
  // --------------------------------------------------------------------------

  setFreePlayOctaveShift(octaveShift) {
    this.freePlayOctaveShift = clampFinite(Math.round(octaveShift), -1, 1, 0);
    return this.freePlayOctaveShift;
  }

  playFreeNote(params = {}) {
    const actorId = String(params.actorId || 'player');
    const equipped = this.equippedByActorId.get(actorId);
    const instId = params.instrumentId || equipped?.instrumentId || 'oak_lute';
    const midiNote = parseNoteTokenToMidi(params.midiNote ?? params.note ?? 60, 60);
    const durationSec = clampFinite(params.durationSec ?? 0.48, 0.08, 4.0, 0.48);
    const velocity = clampFinite(params.velocity ?? 0.84, 0.1, 1.0, 0.84);
    const articulation = String(params.articulation || 'normal');

    const synthRes = this.synth.triggerNote(instId, midiNote, {
      actorId,
      durationSec,
      velocity,
      articulation,
      whenSec: params.whenSec,
    });

    let packet = null;
    if (params.broadcast !== false) {
      packet = Object.freeze({
        packetType: 'BARD_ENSEMBLE_NOTE_V19',
        isChord: false,
        actorId,
        instrumentId: instId,
        midiNotes: Object.freeze([synthRes.midiNote]),
        durationSec,
        velocity,
        articulation,
        timestampMs: Date.now(),
      });
      if (this.onBroadcastEnsemblePacket) {
        this.onBroadcastEnsemblePacket(packet);
      }
    }

    return { synthResult: synthRes, broadcastPacket: packet };
  }

  playFreeChord(params = {}) {
    const actorId = String(params.actorId || 'player');
    const equipped = this.equippedByActorId.get(actorId);
    const instId = params.instrumentId || equipped?.instrumentId || 'oak_lute';
    const preset = FREE_PLAY_CHORD_PRESETS[params.chordDegree] || null;
    const rawNotes = Array.isArray(params.midiNotes)
      ? params.midiNotes
      : preset || [60, 64, 67];
    const midiVoicing = rawNotes.map((n) =>
      clampFinite(parseNoteTokenToMidi(n, 60) + this.freePlayOctaveShift * 12, 24, 104, 60)
    );
    const durationSec = clampFinite(params.durationSec ?? 0.72, 0.12, 4.5, 0.72);
    const velocity = clampFinite(params.velocity ?? 0.68, 0.12, 1.0, 0.68);

    const synthResults = this.synth.triggerChord(instId, midiVoicing, {
      actorId,
      durationSec,
      velocity,
      strumSpreadSec: params.strumSpreadSec ?? 0.024,
      whenSec: params.whenSec,
    });

    let packet = null;
    if (params.broadcast !== false) {
      packet = Object.freeze({
        packetType: 'BARD_ENSEMBLE_NOTE_V19',
        isChord: true,
        actorId,
        instrumentId: instId,
        midiNotes: Object.freeze(midiVoicing),
        durationSec,
        velocity,
        articulation: 'chord_strum',
        timestampMs: Date.now(),
      });
      if (this.onBroadcastEnsemblePacket) {
        this.onBroadcastEnsemblePacket(packet);
      }
    }

    return { synthResults, broadcastPacket: packet };
  }

  handleFreePlayKeyDown(keyOrEvent, options = {}) {
    const code = normalizeKeyBindingCode(keyOrEvent);
    if (code === 'BracketLeft' || code === '-') {
      return { octaveShifted: true, octaveShift: this.setFreePlayOctaveShift(this.freePlayOctaveShift - 1) };
    }
    if (code === 'BracketRight' || code === '=') {
      return { octaveShifted: true, octaveShift: this.setFreePlayOctaveShift(this.freePlayOctaveShift + 1) };
    }

    const mapping = FREE_PLAY_THREE_OCTAVE_KEYMAP[code];
    if (!mapping) return null;

    const shiftSemis =
      mapping.octaveBand === 'number_degree'
        ? this.freePlayOctaveShift * 12
        : (Number(options.transposeSemitones) || 0);
    const midi = clampFinite(mapping.midi + shiftSemis, 36, 98, mapping.midi);

    return this.playFreeNote({
      actorId: options.actorId || 'player',
      instrumentId: options.instrumentId,
      midiNote: midi,
      durationSec: options.durationSec ?? 0.46,
      velocity: options.velocity ?? 0.85,
      articulation: options.articulation || 'normal',
      broadcast: options.broadcast !== false,
    });
  }

  receiveRemoteEnsemblePacket(packet) {
    if (!packet || packet.packetType !== 'BARD_ENSEMBLE_NOTE_V19') {
      return { played: false };
    }
    const instId = MUSICAL_INSTRUMENTS_BY_ID[packet.instrumentId]
      ? packet.instrumentId
      : 'oak_lute';
    const remoteActorId = String(packet.actorId || 'remote_bard');
    const notes = Array.isArray(packet.midiNotes) ? packet.midiNotes : [60];
    if (packet.isChord || notes.length > 1) {
      this.synth.triggerChord(instId, notes, {
        actorId: remoteActorId,
        durationSec: packet.durationSec ?? 0.65,
        velocity: packet.velocity ?? 0.65,
      });
    } else {
      this.synth.triggerNote(instId, notes[0], {
        actorId: remoteActorId,
        durationSec: packet.durationSec ?? 0.45,
        velocity: packet.velocity ?? 0.8,
        articulation: packet.articulation || 'normal',
      });
    }
    return { played: true, actorId: String(packet.actorId || 'remote_bard'), instrumentId: instId };
  }

  // --------------------------------------------------------------------------
  // Auto-Play Sheet Sequencer & 12m Crowd Busking AI
  // --------------------------------------------------------------------------

  startSongPerformance(config = {}) {
    const actorId = String(config.actorId || 'player');
    const song = BARDIC_SONGS_BY_ID[config.songId] || BARDIC_SONGS_36_REPERTOIRE[0];
    const priorEquipped = this.equippedByActorId.get(actorId);
    const rawRequestedInst =
      config.instrumentId ||
      priorEquipped?.instrumentId ||
      song.recommendedInstruments[0] ||
      'oak_lute';
    const resolvedInstId = resolveInstrumentId(rawRequestedInst) || 'oak_lute';
    const inst = MUSICAL_INSTRUMENTS_BY_ID[resolvedInstId] || MUSICAL_INSTRUMENTS_BY_ID.oak_lute;
    const profile = INSTRUMENT_SOCKET_PROFILES[inst.id] || INSTRUMENT_SOCKET_PROFILES.oak_lute;

    // Stop any previous performance by the same actor cleanly before starting a new one
    this.stopPerformance(actorId);

    let temporaryInstrumentSpawned = false;
    let activeEquip = this.equippedByActorId.get(actorId);
    if (!activeEquip && (config.actorRig3D || config.instrumentSocket3D || config.handSocket3D || config.spawnTemporaryInstrument)) {
      activeEquip = this.equipInstrument(actorId, inst.id, {
        actorRig3D: config.actorRig3D || null,
        instrumentSocket3D: config.instrumentSocket3D || null,
        chestSocket3D: config.chestSocket3D || null,
        handSocket3D: config.handSocket3D || null,
        actorController: config.actorController || null,
        carryMode: 'in_hand_playing',
        temporaryPerformanceProp: true,
      });
      temporaryInstrumentSpawned = true;
    } else if (activeEquip && activeEquip.carryMode !== 'in_hand_playing') {
      this.setInstrumentCarryMode(actorId, 'in_hand_playing');
    }

    const interactionSocket = config.interactionSocket || null;
    if (interactionSocket) {
      interactionSocket.occupancy = 'occupied';
      interactionSocket.occupantId = actorId;
      interactionSocket.revision = (interactionSocket.revision || 0) + 1;
    }

    const actorController = config.actorController || activeEquip?.actorController || null;
    if (actorController) {
      dispatchActorActionTransition(actorController, profile.canonicalActionId, {
        durationSec: 0.22,
        enableLifeProps: false,
      });
    }

    const pos = {
      x: Number(config.position?.x) || 0,
      y: Number(config.position?.y) || 0,
      z: Number(config.position?.z) || 0,
    };
    const venueType = String(config.venueType || (config.vesselInstanceId ? 'ship_deck' : 'street_plaza'));
    const isShipDeck = venueType === 'ship_deck' || Boolean(config.vesselInstanceId);
    const isBusking = isShipDeck ? false : config.isBusking !== false;
    let tipHatMesh = null;
    if (isBusking) {
      tipHatMesh = buildBuskingTipHatVoxelMesh3D(0);
      tipHatMesh.position.set(pos.x, pos.y, pos.z + 0.95);
      if (this.sceneRoot && typeof this.sceneRoot.add === 'function') {
        this.sceneRoot.add(tipHatMesh);
      }
    }

    const session = {
      actorId,
      isResidentNpc: Boolean(config.isResidentNpc),
      song,
      instrument: inst,
      socketProfile: profile,
      position: pos,
      settlementId: String(config.settlementId || (isShipDeck ? 'open_sea_deck' : 'riverside_town')),
      venueType,
      vesselInstanceId: config.vesselInstanceId ? String(config.vesselInstanceId) : null,
      deckStationId: config.deckStationId ? String(config.deckStationId) : 'companion_1',
      hasPelagicSpruceUpgrade: this.upgradedInstrumentResonanceById.has(inst.id),
      dayIndex: Number.isFinite(Number(config.dayIndex)) ? Math.floor(Number(config.dayIndex)) : 0,
      isBusking,
      loop: Boolean(config.loop),
      elapsedSec: 0,
      currentBeat: 0,
      nextMelodyIdx: 0,
      nextChordIdx: 0,
      notesPlayedCount: 0,
      gatheredListenerIds: new Set(),
      tipHatMesh,
      temporaryInstrumentSpawned: Boolean(temporaryInstrumentSpawned || config.unmountInstrumentOnCancel),
      interactionSocket,
      actorController,
      completed: false,
      cancelled: false,
      cancelReason: null,
      lastTipOutcome: null,
    };

    this.activeSessionsByActorId.set(actorId, session);
    return session;
  }

  bindAudioService(audioService) {
    if (this.audioBridge) {
      this.audioBridge.bindAudioService(audioService);
    }
    if (this.synth && typeof this.synth.bindAudioService === 'function') {
      this.synth.bindAudioService(audioService);
    }
    return this;
  }

  getActiveVoiceCount(actorId = null) {
    if (this.synth && typeof this.synth.getActiveVoiceCount === 'function') {
      return this.synth.getActiveVoiceCount(actorId);
    }
    return this.audioBridge ? this.audioBridge.getActiveVoiceCount(actorId) : 0;
  }

  stopPerformance(actorId, nearbyNpcs = [], options = {}) {
    const id = String(actorId || 'player');
    const session = this.activeSessionsByActorId.get(id);
    const eq = this.equippedByActorId.get(id);

    if (this.synth && typeof this.synth.stopActorVoices === 'function') {
      this.synth.stopActorVoices(id, options.reason || 'PERFORMANCE_STOPPED');
    } else if (this.audioBridge) {
      this.audioBridge.stopActorVoices(id, options.reason || 'PERFORMANCE_STOPPED');
    }

    if (session?.tipHatMesh) {
      disposeInstrumentObject3D(session.tipHatMesh);
      session.tipHatMesh = null;
    }

    if (session?.interactionSocket) {
      session.interactionSocket.occupancy = 'free';
      session.interactionSocket.occupantId = null;
      session.interactionSocket.revision = (session.interactionSocket.revision || 0) + 1;
      session.interactionSocket = null;
    }

    const shouldUnmountProp =
      options.unmountInstrument === true ||
      Boolean(session?.temporaryInstrumentSpawned) ||
      Boolean(eq?.isTemporaryPerformanceProp);
    if (shouldUnmountProp) {
      this.unequipInstrument(id);
    }

    const controller = session?.actorController || eq?.actorController || null;
    if (controller) {
      dispatchActorActionTransition(controller, 'idle_breathing_look', {
        durationSec: 0.18,
      });
    }

    if (!session) return null;

    for (let i = 0; i < nearbyNpcs.length; i++) {
      const npc = nearbyNpcs[i];
      if (npc && session.gatheredListenerIds.has(String(npc.npcId || npc.id))) {
        npc.movementPausedForMusic = false;
        npc.musicAudiencePoseId = null;
      }
    }
    this.activeSessionsByActorId.delete(id);
    return session;
  }

  /**
   * Atomically cancels an active or equipping musical performance at ANY stage
   * (combat hit, dialogue interruption, movement cancel, save switch, or session teardown),
   * detaching 100% of temporary instrument & busking hat nodes with zero residue.
   */
  cancelPerformance(actorId, reason = 'USER_CANCELLED', nearbyNpcs = []) {
    const id = String(actorId || 'player');
    const session = this.activeSessionsByActorId.get(id);
    if (session) {
      session.cancelled = true;
      session.cancelReason = reason;
    }
    const stopped = this.stopPerformance(id, nearbyNpcs, {
      unmountInstrument: true,
      reason,
    });
    return {
      ok: true,
      cancelled: true,
      actorId: id,
      cancelReason: reason,
      hadActiveSession: Boolean(stopped),
      remainingActiveVoices: this.getActiveVoiceCount(id),
    };
  }

  dispose() {
    for (const actorId of Array.from(this.activeSessionsByActorId.keys())) {
      this.cancelPerformance(actorId, 'SESSION_TEARDOWN');
    }
    for (const actorId of Array.from(this.equippedByActorId.keys())) {
      this.unequipInstrument(actorId);
    }
    if (this.synth && typeof this.synth.stopAllVoices === 'function') {
      this.synth.stopAllVoices('SESSION_TEARDOWN');
    }
    if (this.synth && typeof this.synth.dispose === 'function') {
      this.synth.dispose();
    } else if (this.audioBridge) {
      this.audioBridge.dispose();
    }
    this.activeSessionsByActorId.clear();
    this.equippedByActorId.clear();
  }

  /**
   * Advances active musical performances, triggers scheduled melody + bass/chord notes,
   * animates 3D performer/instrument poses, gathers NPCs within `<= 12m` to stop and clap
   * on the beat, and settles `1 ~ 8` coin tips with strict daily anti-farming caps upon completion.
   */
  update(dtSec, worldContext = {}) {
    const dt = clampFinite(dtSec, 0.0, 2.0, 0.016);
    if (this.audioBridge) {
      this.audioBridge.advanceClock(dt);
    }
    const npcs = Array.isArray(worldContext.npcs) ? worldContext.npcs : [];
    const completedEvents = [];

    for (const [actorId, session] of this.activeSessionsByActorId.entries()) {
      if (session.completed) continue;

      session.elapsedSec += dt;
      const beatsPerSec = session.song.bpm / 60.0;
      const targetBeat = session.elapsedSec * beatsPerSec;
      session.currentBeat = targetBeat;

      // 1) Trigger due melody notes
      const melody = session.song.melodyNotes;
      while (
        session.nextMelodyIdx < melody.length &&
        melody[session.nextMelodyIdx].beat <= targetBeat + 1e-4
      ) {
        const noteEvt = melody[session.nextMelodyIdx];
        const noteDurSec = Math.max(0.09, noteEvt.durationBeats / beatsPerSec);
        this.synth.triggerNote(session.instrument.id, noteEvt.midi, {
          actorId,
          durationSec: noteDurSec,
          velocity: noteEvt.velocity,
          articulation: noteEvt.articulation,
        });
        session.notesPlayedCount += 1;
        session.nextMelodyIdx += 1;
      }

      // 2) Trigger due accompaniment bass / chord voicings
      const chords = session.song.bassChordTrack;
      while (
        session.nextChordIdx < chords.length &&
        chords[session.nextChordIdx].beat <= targetBeat + 1e-4
      ) {
        const chordEvt = chords[session.nextChordIdx];
        const chordDurSec = Math.max(0.18, chordEvt.durationBeats / beatsPerSec);
        if (session.instrument.supportsChords) {
          this.synth.triggerChord(session.instrument.id, chordEvt.midiVoicing, {
            actorId,
            durationSec: chordDurSec,
            velocity: chordEvt.velocity * 0.72,
            strumSpreadSec: 0.022,
          });
        } else {
          this.synth.triggerNote(session.instrument.id, chordEvt.bassMidi, {
            actorId,
            durationSec: chordDurSec * 0.55,
            velocity: chordEvt.velocity * 0.55,
          });
        }
        session.nextChordIdx += 1;
      }

      // 3) Animate performer 3D pose & articulated instrument parts
      const eq = this.equippedByActorId.get(actorId);
      if (eq) {
        animatePerformerAndInstrument3D(
          eq.actorRig3D,
          eq.mesh3D,
          session.elapsedSec,
          session.song.bpm
        );
      }

      // 4) Gather nearby townspeople & tavern patrons within 12.0m to pause, face bard & clap on beat
      const beatPhase01 = targetBeat - Math.floor(targetBeat);
      const activeListeners = [];
      for (let i = 0; i < npcs.length; i++) {
        const npc = npcs[i];
        if (!npc) continue;
        const npcId = String(npc.npcId || npc.id || `npc_${i}`);
        if (npcId === actorId) continue;
        if (npc.routineState === 'sleeping_in_bed') continue;

        const nx = Number(npc.position?.x ?? npc.x) || 0;
        const nz = Number(npc.position?.z ?? npc.z) || 0;
        const dist = Math.hypot(nx - session.position.x, nz - session.position.z);

        const upgradeRec = this.upgradedInstrumentResonanceById.get(session.instrument.id);
        const effGatherRadius = BUSKING_AUDIENCE_RADIUS_M + (upgradeRec?.buskingRadiusBonusM || 0);
        if (dist <= effGatherRadius) {
          session.gatheredListenerIds.add(npcId);
          npc.movementPausedForMusic = true;
          npc.facingTargetPos = { x: session.position.x, z: session.position.z };
          npc.musicAudiencePoseId =
            session.song.bpm >= 120 ? 'tavern_joyful_clap_and_sway' : 'attentive_nod_and_clap';
          npc.beatClapPulse = Number(Math.max(0, Math.cos(beatPhase01 * Math.PI * 2)).toFixed(3));
          activeListeners.push(npc);
        } else if (session.gatheredListenerIds.has(npcId)) {
          session.gatheredListenerIds.delete(npcId);
          npc.movementPausedForMusic = false;
          npc.musicAudiencePoseId = null;
        }
      }

      // 5) Song completion -> settle tip coins (1 ~ 8, strictly capped daily) & silent hidden affinity
      if (targetBeat >= session.song.totalBeats) {
        if (session.loop) {
          session.elapsedSec = 0;
          session.currentBeat = 0;
          session.nextMelodyIdx = 0;
          session.nextChordIdx = 0;
        } else {
          session.completed = true;
          const outcome = this._settleCompletedPerformance(session, activeListeners);
          session.lastTipOutcome = outcome;
          completedEvents.push(outcome);
          // Release NPCs back to daily walk after applauding
          for (let i = 0; i < activeListeners.length; i++) {
            activeListeners[i].movementPausedForMusic = false;
            activeListeners[i].musicAudiencePoseId = 'applause_cheer_bow';
          }
          if (session.interactionSocket) {
            session.interactionSocket.occupancy = 'free';
            session.interactionSocket.occupantId = null;
            session.interactionSocket.revision = (session.interactionSocket.revision || 0) + 1;
            session.interactionSocket = null;
          }
          if (session.temporaryInstrumentSpawned) {
            this.unequipInstrument(actorId);
          }
          if (session.actorController) {
            dispatchActorActionTransition(session.actorController, 'idle_breathing_look', {
              durationSec: 0.18,
            });
          }
          this.activeSessionsByActorId.delete(actorId);
        }
      }
    }

    return completedEvents;
  }

  _settleCompletedPerformance(session, activeListeners) {
    const listenerCount = activeListeners.length;
    const dayKey = session.dayIndex;
    const settlementKey = `${dayKey}:${session.settlementId}`;

    const earnedGlobalToday = this._dailyGlobalTipLedger.get(dayKey) || 0;
    const earnedSettlementToday = this._dailySettlementTipLedger.get(settlementKey) || 0;

    const remainingGlobal = Math.max(0, DAILY_GLOBAL_BUSKING_CAP_COINS - earnedGlobalToday);
    const remainingSettlement = Math.max(
      0,
      DAILY_SETTLEMENT_BUSKING_CAP_COINS - earnedSettlementToday
    );
    const capAllowance = Math.min(remainingGlobal, remainingSettlement);

    let awardedCoins = 0;
    let dailyCapReached = false;
    let crowdReactionZh = '曲音落下，四周空巷回荡着余韵。';

    if (session.isBusking && !session.isResidentNpc && listenerCount > 0) {
      // Deterministic lively tip calculation in [1 .. 8] based on audience size & song richness
      const seed = hashSeedString32(
        `${session.actorId}:${session.song.id}:${dayKey}:${earnedGlobalToday}:${listenerCount}`
      );
      const rawTip = Math.min(
        BUSKING_SINGLE_TIP_MAX_COINS,
        Math.max(
          BUSKING_SINGLE_TIP_MIN_COINS,
          Math.min(5, listenerCount) + Math.floor(deterministicRoll01(seed) * 4)
        )
      );

      if (capAllowance > 0) {
        awardedCoins = Math.min(rawTip, capAllowance);
        this._dailyGlobalTipLedger.set(dayKey, earnedGlobalToday + awardedCoins);
        this._dailySettlementTipLedger.set(settlementKey, earnedSettlementToday + awardedCoins);
        dailyCapReached = awardedCoins < rawTip || capAllowance - awardedCoins === 0;
        crowdReactionZh = `围听的街坊齐声喝彩鼓掌，叮叮当当往地上的毡帽里抛入${awardedCoins}枚铜银零钱！`;
      } else {
        awardedCoins = 0;
        dailyCapReached = true;
        crowdReactionZh = '街坊们笑着拍手叫好：“曲子真地道！今儿大伙兜里的散碎铜板都捧过场啦！”';
      }

      // Rebuild tip hat mesh with visible landed coins
      if (session.tipHatMesh) {
        const refreshedHat = buildBuskingTipHatVoxelMesh3D(awardedCoins);
        refreshedHat.position.copy(session.tipHatMesh.position);
        if (session.tipHatMesh.parent) {
          const parent = session.tipHatMesh.parent;
          parent.remove(session.tipHatMesh);
          parent.add(refreshedHat);
        }
        session.tipHatMesh = refreshedHat;
      }

      // Quietly record concrete musical warmth in HiddenAffinityEngine (0 numeric affinity outputs!)
      if (
        this.hiddenAffinityEngine &&
        typeof this.hiddenAffinityEngine.recordPlayerInteractionDeed === 'function'
      ) {
        for (let i = 0; i < activeListeners.length; i++) {
          const listener = activeListeners[i];
          const npcId = String(listener.npcId || listener.id || '');
          if (!npcId) continue;
          const pairKey = `${dayKey}:${npcId}`;
          if (this._dailyAffinityRecordedPairs.has(pairKey)) continue;
          this._dailyAffinityRecordedPairs.add(pairKey);
          const isCampfireEnsemble =
            session.venueType === 'campfire_circle' ||
            session.venueType === 'campfire_hearth' ||
            session.isCampfireDuet === true;
          this.hiddenAffinityEngine.recordPlayerInteractionDeed(
            npcId,
            isCampfireEnsemble ? 'campfire_duet_harmony' : 'polite_daily_chat',
            {
              dayIndex: dayKey,
              subtle: !isCampfireEnsemble,
              npcNameZh: listener.nameZh,
              targetLabelZh: session.song.titleZh,
            }
          );
        }
      }
    } else if (listenerCount > 0) {
      crowdReactionZh = '在场听众随着尾音轻轻击节赞叹，神色舒展。';
    }

    // Guaranteed 0 affinity numbers in returned event object
    return Object.freeze({
      actorId: session.actorId,
      songId: session.song.id,
      songTitleZh: session.song.titleZh,
      lyricsZh: session.song.lyricsZh,
      instrumentId: session.instrument.id,
      instrumentTitleZh: session.instrument.titleZh,
      settlementId: session.settlementId,
      listenerCount,
      awardedTipCoins: awardedCoins,
      dailyTipCapReached: dailyCapReached,
      crowdReactionZh,
    });
  }

  /**
   * Drives resident tavern, harbor, steppe, and plaza NPC bards across the 24-hour clock
   * so taverns and plazas naturally resound with rotating songs.
   */
  updateResidentTavernBards(residentBards = [], hourOfDay = 19, dtSec = 0.016, nearbyNpcs = []) {
    const h = ((Number(hourOfDay) % 24) + 24) % 24;
    let poolKey = 'evening_tavern';
    if (h >= 5 && h < 11) poolKey = 'morning';
    else if (h >= 11 && h < 17) poolKey = 'afternoon';
    else if (h >= 17 && h < 22) poolKey = 'evening_tavern';
    else poolKey = 'late_night_epic';

    const pool = SHICHEN_REPERTOIRE_ROTATION[poolKey];
    const started = [];

    for (let i = 0; i < residentBards.length; i++) {
      const bard = residentBards[i];
      if (!bard) continue;
      const bardId = String(bard.npcId || bard.id || `resident_bard_${i}`);
      if (h >= 1 && h < 5 && bard.playsLateNightVigils !== true) {
        this.stopPerformance(bardId, nearbyNpcs);
        continue;
      }

      if (!this.activeSessionsByActorId.has(bardId)) {
        const slotIdx = (Math.floor(h) + i) % pool.length;
        const songId = pool[slotIdx];
        const song = BARDIC_SONGS_BY_ID[songId] || BARDIC_SONGS_36_REPERTOIRE[0];
        const preferredInst =
          bard.preferredInstrumentId || song.recommendedInstruments[0] || 'oak_lute';

        if (!this.equippedByActorId.has(bardId)) {
          this.equipInstrument(bardId, preferredInst, {
            actorRig3D: bard.rig3D || null,
            carryMode: 'in_hand_playing',
          });
        }

        const sess = this.startSongPerformance({
          actorId: bardId,
          isResidentNpc: true,
          isBusking: false,
          songId: song.id,
          instrumentId: preferredInst,
          position: bard.position || { x: 0, y: 0, z: 0 },
          settlementId: bard.settlementId || 'riverside_tavern',
          venueType: bard.venueType || 'tavern_hearth',
          loop: false,
        });
        started.push({
          bardId,
          songId: sess.song.id,
          songTitleZh: sess.song.titleZh,
          instrumentId: sess.instrument.id,
          timeBand: poolKey,
        });
      }
    }

    if (dtSec > 0) {
      this.update(dtSec, { npcs: nearbyNpcs });
    }
    return started;
  }

  /**
   * Starts a live sea-shanty performance on the deck of a sailing or anchored vessel
   * (supports solo player or co-op crewmates playing accordion, flute, fiddle, horn, or tambourine).
   */
  startShipboardShantyPerformance(config = {}) {
    const songId = SEA_SHANTY_NAUTICAL_PROFILES_8[config.songId]
      ? config.songId
      : 'song_11_haul_the_staysail';
    const instrumentId = MUSICAL_INSTRUMENTS_BY_ID[config.instrumentId]
      ? config.instrumentId
      : 'sailor_button_accordion';
    return this.startSongPerformance({
      ...config,
      songId,
      instrumentId,
      venueType: 'ship_deck',
      isBusking: false,
      loop: config.loop !== false,
    });
  }

  /**
   * Returns active deck musical performers for `MaritimeSeafaringDirector3D.evaluateShipboardSeaShantySynergy`.
   */
  getActiveShipboardPerformances(vesselInstanceId = null) {
    const performers = [];
    for (const session of this.activeSessionsByActorId.values()) {
      if (session.completed) continue;
      if (session.venueType !== 'ship_deck' && !session.vesselInstanceId) continue;
      if (vesselInstanceId && session.vesselInstanceId && session.vesselInstanceId !== vesselInstanceId) {
        continue;
      }
      performers.push({
        actorId: session.actorId,
        songId: session.song.id,
        instrumentId: session.instrument.id,
        deckStationId: session.deckStationId,
        currentBeat: session.currentBeat,
        hasPelagicSpruceUpgrade: Boolean(
          session.hasPelagicSpruceUpgrade ||
            this.upgradedInstrumentResonanceById.has(session.instrument.id)
        ),
      });
    }
    return performers;
  }

  /**
   * Commissions an authentic Mainland Celestial Luthier Workshop soundboard/bridge upgrade
   * using offshore island specialty materials (such as `pelagic_wind_seasoned_spruce_soundboard`
   * harvested from `island_01_cliff_lighthouse_islet`).
   */
  commissionPelagicTonewoodUpgrade(params = {}) {
    const materialId = String(params.materialId || 'pelagic_wind_seasoned_spruce_soundboard');
    const tonewood = LUTHIER_PELAGIC_TONEWOOD_CATALOG[materialId];
    if (!tonewood) {
      return { ok: false, reason: 'unknown_pelagic_tonewood_material' };
    }
    const instrumentId = String(params.instrumentId || 'tavern_spruce_fiddle');
    const inst = MUSICAL_INSTRUMENTS_BY_ID[instrumentId];
    if (!inst) {
      return { ok: false, reason: 'unknown_instrument_id' };
    }
    if (!tonewood.compatibleInstruments.includes(inst.id)) {
      return {
        ok: false,
        reason: 'instrument_incompatible_with_tonewood',
        compatibleInstruments: tonewood.compatibleInstruments,
      };
    }

    const shopId = String(params.shopId || 'harbor_whitegull_concertina_shop');
    const shop =
      CELESTIAL_LUTHIER_SHOPS_CATALOG[shopId] ||
      CELESTIAL_LUTHIER_SHOPS_CATALOG.harbor_whitegull_concertina_shop;

    if (params.playerPos && params.shopPos) {
      const dist = Math.hypot(
        (Number(params.playerPos.x) || 0) - (Number(params.shopPos.x) || 0),
        (Number(params.playerPos.z) || 0) - (Number(params.shopPos.z) || 0)
      );
      if (dist > 6.5) {
        return {
          ok: false,
          reason: 'must_visit_luthier_workbench_in_person',
          distanceM: Number(dist.toFixed(2)),
          requiredDistanceM: 6.5,
        };
      }
    }

    const inventory = params.inventory && typeof params.inventory === 'object' ? params.inventory : null;
    if (inventory) {
      const ownedQty = Number(inventory[materialId] ?? 0);
      if (ownedQty < 1) {
        return { ok: false, reason: 'missing_pelagic_tonewood_material', requiredMaterialId: materialId };
      }
    }

    const walletGold = Number.isFinite(Number(params.walletGold)) ? Number(params.walletGold) : Infinity;
    if (walletGold < tonewood.craftFeeGold) {
      return {
        ok: false,
        reason: 'insufficient_gold_for_luthier_craft',
        requiredGold: tonewood.craftFeeGold,
        walletGold,
      };
    }

    if (inventory) {
      inventory[materialId] = Math.max(0, Number(inventory[materialId]) - 1);
    }

    const upgradeRecord = Object.freeze({
      instrumentId: inst.id,
      instrumentTitleZh: inst.titleZh,
      materialId: tonewood.materialId,
      materialNameZh: tonewood.nameZh,
      upgradeTitleZh: tonewood.upgradeTitleZh,
      shopId: shop.shopId,
      masterNameZh: shop.masterNameZh,
      harmonicWarmthGainMul: tonewood.harmonicWarmthGainMul,
      marineFaunaResonanceBonus: tonewood.marineFaunaResonanceBonus,
      buskingRadiusBonusM: tonewood.buskingRadiusBonusM,
    });
    this.upgradedInstrumentResonanceById.set(inst.id, upgradeRecord);
    this.ownedInstrumentIds.add(inst.id);

    return {
      ok: true,
      upgrade: upgradeRecord,
      goldSpent: tonewood.craftFeeGold,
      remainingGold: Number.isFinite(walletGold) ? Math.max(0, walletGold - tonewood.craftFeeGold) : null,
      luthierLineZh: `${shop.masterNameZh}轻叩${tonewood.nameZh}赞叹道：“断崖海风吹足三载的紧致木纹！换上这块面板，这把${inst.titleZh}在海上拉响时连白鸥和须鲸都会循声而来！”`,
    };
  }

  serialize() {
    const upgrades = [];
    for (const [instId, rec] of this.upgradedInstrumentResonanceById.entries()) {
      upgrades.push([instId, { ...rec }]);
    }
    return Object.freeze({
      contractVersion: 1,
      ownedInstrumentIds: Object.freeze(Array.from(this.ownedInstrumentIds)),
      freePlayOctaveShift: this.freePlayOctaveShift,
      dailyGlobalTipLedger: Object.freeze(Array.from(this._dailyGlobalTipLedger.entries())),
      dailySettlementTipLedger: Object.freeze(Array.from(this._dailySettlementTipLedger.entries())),
      upgradedInstrumentResonance: Object.freeze(upgrades),
    });
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, errorCode: 'INVALID_BARDIC_SNAPSHOT' };
    }
    for (const actorId of Array.from(this.activeSessionsByActorId.keys())) {
      this.cancelPerformance(actorId, 'HYDRATE_RESET');
    }
    this.ownedInstrumentIds = new Set(
      Array.isArray(snapshot.ownedInstrumentIds) && snapshot.ownedInstrumentIds.length > 0
        ? snapshot.ownedInstrumentIds.filter((id) => Boolean(MUSICAL_INSTRUMENTS_BY_ID[id]))
        : ['oak_lute']
    );
    if (this.ownedInstrumentIds.size === 0) {
      this.ownedInstrumentIds.add('oak_lute');
    }
    this.freePlayOctaveShift = clampFinite(snapshot.freePlayOctaveShift, -1, 1, 0);
    this._dailyGlobalTipLedger = new Map(
      Array.isArray(snapshot.dailyGlobalTipLedger) ? snapshot.dailyGlobalTipLedger : []
    );
    this._dailySettlementTipLedger = new Map(
      Array.isArray(snapshot.dailySettlementTipLedger) ? snapshot.dailySettlementTipLedger : []
    );
    this.upgradedInstrumentResonanceById = new Map(
      Array.isArray(snapshot.upgradedInstrumentResonance) ? snapshot.upgradedInstrumentResonance : []
    );
    return {
      ok: true,
      ownedInstrumentsCount: this.ownedInstrumentIds.size,
    };
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }
}
