/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown — V19 Co-op Multiplayer Architecture
 * src/platform/MultiplayerNetcodeAndSync.js
 *
 * 商业级 4 人合作 CRPG 可插拔联机网络同步架构：
 * 1. 可插拔传输层抽象 (MultiplayerTransportAdapterBase) 与四类即插即用实现：
 *    - WebSocketRelayTransportAdapter（房间握手、心跳保活、指数退避重连、二进制/JSON 双帧协议）
 *    - WebRTCPeerMeshTransportAdapter（非可靠低延迟姿态通道 + 可靠有序指令通道双轨分离 + SDP/ICE 信令）
 *    - BroadcastChannelLocalCoopTransportAdapter（单机双浏览器标签页免服务器毫秒级自动发现联机）
 *    - InMemoryLoopbackTransportAdapter + InMemoryRoomHub（零外部依赖内存交换机与多实例联机测试总线）
 * 2. 主客权威分离与确定性动作指令总线 (AuthoritativeRoomSession & DeterministicCommandEnvelope)：
 *    - 单调序列号 seq、逻辑帧 tick、发起者 peerId、FNV-1a 32 位防篡改摘要
 *    - 覆盖七大联机协同域：位置动作同步、捏脸与双通道染色时装广播、租屋家具摆设与货架补货仲裁、
 *      双桅/卡拉维尔帆船多人船员协同（掌舵/控帆/船舷弩炮/船头垂钓）、吟游诗人多乐器时间轴合奏、
 *      回合制战术先攻并发意图、商贩防双花扣减与皇家拍卖行多人并发竞价托管仲裁
 * 3. 远端联机队友三维平滑插值与微体素名牌控制器 (RemotePeerAvatarReplicator3D)：
 *    - 100ms 抖动缓冲 + 三次 Hermite 位置速度样条插值 + 最短弧度朝向插值 + 断包阻尼外推保护
 *    - 100% 阶梯微体素 BufferGeometry 远端角色部件、双通道染色外观与头顶微体素名牌（零光滑几何原语）
 * ============================================================================ */

import * as THREE from 'three';
import { WorldClock } from '../time/index.js';
import {
  CONNECTION_STATES,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
  TransportLayer,
  HostAuthoritativeSession,
  ClientReplicator3D,
  createMultiplayerRuntime,
} from '../network/index.js';

export {
  CONNECTION_STATES,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
  TransportLayer,
  HostAuthoritativeSession,
  ClientReplicator3D,
  createMultiplayerRuntime,
};

export const NETCODE_PROTOCOL_VERSION = 'CINDER-NET-V19.4';
export const MAX_COOP_PARTY_PEERS = 4;

export const NETCODE_CHANNELS = Object.freeze({
  UNRELIABLE_FAST: 'unreliable_fast',
  RELIABLE_ORDERED: 'reliable_ordered'
});

export const NETCODE_WIRE_ENCODINGS = Object.freeze({
  JSON: 'json',
  BINARY: 'binary'
});

export const PEER_APPEARANCE_AND_FASHION_SYNC_V19 = 'PEER_APPEARANCE_AND_FASHION_SYNC_V19';
export const MULTI_CREW_VESSEL_HELM_SAIL_SYNC = 'MULTI_CREW_VESSEL_HELM_SAIL_SYNC';
export const SHARED_TABLETOP_DINING_SYNC = 'SHARED_TABLETOP_DINING_SYNC';

export const NETCODE_MESSAGE_KINDS = Object.freeze({
  HELLO_JOIN_ROOM: 'HELLO_JOIN_ROOM',
  WELCOME_ROOM_ACK: 'WELCOME_ROOM_ACK',
  HEARTBEAT_PING: 'HEARTBEAT_PING',
  HEARTBEAT_PONG: 'HEARTBEAT_PONG',
  PEER_ANNOUNCE_BEACON: 'PEER_ANNOUNCE_BEACON',
  PEER_LEAVE_NOTICE: 'PEER_LEAVE_NOTICE',
  COMMAND_ENVELOPE: 'COMMAND_ENVELOPE',
  AUTHORITATIVE_COMMIT: 'AUTHORITATIVE_COMMIT',
  AUTHORITATIVE_REJECT: 'AUTHORITATIVE_REJECT',
  WORLD_SNAPSHOT_SYNC: 'WORLD_SNAPSHOT_SYNC',
  RECONNECT_RESYNC_REQUEST: 'RECONNECT_RESYNC_REQUEST',
  RECONNECT_RESYNC_BUNDLE: 'RECONNECT_RESYNC_BUNDLE',
  WEBRTC_SIGNAL_SDP_ICE: 'WEBRTC_SIGNAL_SDP_ICE'
});

export const NETCODE_COMMAND_TYPES = Object.freeze({
  PLAYER_TRANSFORM_POSE: 'PLAYER_TRANSFORM_POSE',
  PLAYER_APPEARANCE_FASHION_SYNC: 'PLAYER_APPEARANCE_FASHION_SYNC',
  PEER_APPEARANCE_AND_FASHION_SYNC_V19,
  WORLD_FURNITURE_PLACE_OR_STOCK: 'WORLD_FURNITURE_PLACE_OR_STOCK',
  MARITIME_CREW_STATION_CONTROL: 'MARITIME_CREW_STATION_CONTROL',
  MULTI_CREW_VESSEL_HELM_SAIL_SYNC,
  BARD_ENSEMBLE_NOTE_EVENT: 'BARD_ENSEMBLE_NOTE_EVENT',
  SHARED_TABLETOP_DINING_SYNC,
  TACTICAL_COMBAT_TURN_INTENT: 'TACTICAL_COMBAT_TURN_INTENT',
  MERCHANT_OR_AUCTION_BID_TX: 'MERCHANT_OR_AUCTION_BID_TX',
  TRANSFORM_POSE: 'PLAYER_TRANSFORM_POSE',
  APPEARANCE_FASHION: 'PLAYER_APPEARANCE_FASHION_SYNC',
  BARD_ENSEMBLE_NOTE: 'BARD_ENSEMBLE_NOTE_EVENT'
});

export const CANONICAL_30_AVATAR_ACTIONS = Object.freeze([
  'idle_breathe',
  'walk_stride',
  'run_sprint',
  'sneak_crouch',
  'jump_vault',
  'wave_greet',
  'bow_salute',
  'sit_chair',
  'sleep_bed',
  'hammer_anvil',
  'stir_cauldron',
  'chop_wood',
  'mine_ore',
  'cast_fishing_rod',
  'reel_fishing_rod',
  'water_crops',
  'harvest_herb',
  'strum_lute',
  'play_flute',
  'beat_wardrum',
  'steer_ship_helm',
  'haul_sail_rope',
  'aim_deck_ballista',
  'place_furniture',
  'appraise_monocle',
  'melee_slash',
  'shield_block',
  'draw_longbow',
  'channel_arcane_spell',
  'drink_potion'
]);

export const CANONICAL_V19_COOP_EXTRA_ACTIONS = Object.freeze([
  'bow_spruce_violin',
  'crow_nest_lookout',
  'seated_table_dining_eat',
  'seated_table_dining_toast'
]);

const VALID_AVATAR_ACTION_SET = new Set([
  ...CANONICAL_30_AVATAR_ACTIONS,
  ...CANONICAL_V19_COOP_EXTRA_ACTIONS
]);

export const CANONICAL_7_FASHION_SLOTS = Object.freeze([
  'headgear',
  'chest_tunic',
  'leg_breeches',
  'boots',
  'gloves',
  'cloak_cape',
  'waist_accessory'
]);

export const CANONICAL_17_PLAYABLE_RACES_V19 = Object.freeze([
  'human',
  'high_elf',
  'wood_elf',
  'drow_elf',
  'copper_dwarf',
  'hill_dwarf',
  'lightfoot_halfling',
  'rock_gnome',
  'half_elf',
  'half_orc',
  'dragonborn',
  'tiefling',
  'aasimar',
  'wolf_ear_therian',
  'cat_ear_therian',
  'fox_tail_therian',
  'myconid_kin'
]);

export const CANONICAL_8_FACE_SHAPES_V19 = Object.freeze([
  'oval_balanced',
  'chiseled_knight',
  'soft_youthful',
  'angular_scholar',
  'broad_dwarven',
  'slender_elven',
  'rugged_seafarer',
  'regal_highborn'
]);

export const CANONICAL_20_HAIRSTYLES_V19 = Object.freeze([
  'hair_01_braided_ranger',
  'hair_02_knight_cropped',
  'hair_03_elven_silver_cascade',
  'hair_04_seafarer_bandana_tail',
  'hair_05_dwarven_twin_plaits',
  'hair_06_scholar_half_bun',
  'hair_07_bard_feathered_waves',
  'hair_08_twin_spiral_ribbons',
  'hair_09_highland_ponytail',
  'hair_10_floral_crown_updo',
  'hair_11_windswept_short',
  'hair_12_noble_side_part',
  'hair_13_artisan_kerchief_bob',
  'hair_14_therian_wild_mane',
  'hair_15_abbey_tonsure_fringe',
  'hair_16_corsair_dread_locks',
  'hair_17_starfall_long_straight',
  'hair_18_meadow_side_braid',
  'hair_19_forge_topknot',
  'hair_20_moonlight_curls'
]);

export const CANONICAL_4_PHYSIQUE_BUILDS_V19 = Object.freeze([
  'slender',
  'balanced',
  'athletic',
  'stout'
]);

export const CANONICAL_36_NATURAL_DYE_PALETTE_V19 = Object.freeze([
  { index: 0, id: 'dye_01_undyed_linen', hex: '#d8cbb8' },
  { index: 1, id: 'dye_02_walnut_umber', hex: '#5c3a21' },
  { index: 2, id: 'dye_03_madder_crimson', hex: '#9e2a2b' },
  { index: 3, id: 'dye_04_woad_indigo', hex: '#264653' },
  { index: 4, id: 'dye_05_lapis_royal_blue', hex: '#1d4e89' },
  { index: 5, id: 'dye_06_malachite_green', hex: '#2a9d8f' },
  { index: 6, id: 'dye_07_damask_rose_blush', hex: '#c95d7a' },
  { index: 7, id: 'dye_08_saffron_amber', hex: '#d4a454' },
  { index: 8, id: 'dye_09_silver_alum_moonwhite', hex: '#eef2f5' },
  { index: 9, id: 'dye_10_charcoal_obsidian', hex: '#232629' },
  { index: 10, id: 'dye_11_pine_needle_olive', hex: '#3a5a40' },
  { index: 11, id: 'dye_12_ochre_terracotta', hex: '#bc6c25' },
  { index: 12, id: 'dye_13_cochineal_scarlet', hex: '#b5173e' },
  { index: 13, id: 'dye_14_azurite_cerulean', hex: '#277da1' },
  { index: 14, id: 'dye_15_lichen_amethyst', hex: '#6d597a' },
  { index: 15, id: 'dye_16_weld_lemon_gold', hex: '#e9c46a' },
  { index: 16, id: 'dye_17_oak_bark_tan', hex: '#8c6a3b' },
  { index: 17, id: 'dye_18_cinnabar_vermilion', hex: '#c84b31' },
  { index: 18, id: 'dye_19_sea_kelp_teal', hex: '#1f6f78' },
  { index: 19, id: 'dye_20_lavender_mist', hex: '#8e7dbe' },
  { index: 20, id: 'dye_21_copper_patina_mint', hex: '#52b788' },
  { index: 21, id: 'dye_22_chestnut_russet', hex: '#7c2d12' },
  { index: 22, id: 'dye_23_birch_ash_grey', hex: '#7f8c8d' },
  { index: 23, id: 'dye_24_mulberry_plum', hex: '#5e3052' },
  { index: 24, id: 'dye_25_beeswax_honey', hex: '#dda15e' },
  { index: 25, id: 'dye_26_iron_gall_slate', hex: '#3d405b' },
  { index: 26, id: 'dye_27_coral_peach', hex: '#e07a5f' },
  { index: 27, id: 'dye_28_moss_sage', hex: '#81b29a' },
  { index: 28, id: 'dye_29_wheat_cream', hex: '#f2cc8f' },
  { index: 29, id: 'dye_30_storm_navy', hex: '#1b263b' },
  { index: 30, id: 'dye_31_burgundy_wine', hex: '#6a1e2d' },
  { index: 31, id: 'dye_32_turquoise_reef', hex: '#38a3a5' },
  { index: 32, id: 'dye_33_bronze_filigree', hex: '#a37b45' },
  { index: 33, id: 'dye_34_frost_sky_blue', hex: '#90caf9' },
  { index: 34, id: 'dye_35_clover_emerald', hex: '#2d6a4f' },
  { index: 35, id: 'dye_36_gilded_sun_gold', hex: '#eab308' }
]);

export const CANONICAL_ENSEMBLE_INSTRUMENTS_V19 = Object.freeze([
  'pearwood_lute',
  'emerald_bamboo_flute',
  'spruce_violin',
  'goatskin_hand_drum',
  'traveler_harp',
  'brass_harmonica'
]);

export const CANONICAL_24_3D_TABLEWARE_DISHES_V19 = Object.freeze([
  'dish_01_bluewhite_porcelain_steamed_seabass',
  'dish_02_zisha_steam_pot_truffle_chicken',
  'dish_03_lacquer_tray_bluefin_sashimi',
  'dish_04_brass_hotpot_scorpion_mushroom_broth',
  'dish_05_castiron_sizzle_rosemary_lamb_chops',
  'dish_06_bamboo_steamer_crab_roe_dumplings',
  'dish_07_chilled_crystal_purple_urchin_custard',
  'dish_08_oak_board_honey_glazed_roast_goose',
  'dish_09_copper_pan_garlic_butter_reef_crab',
  'dish_10_celadon_bowl_braised_pork_belly',
  'dish_11_clay_casserole_smoked_blindfish_tofu',
  'dish_12_gilded_platter_crispy_suckling_pig',
  'dish_13_stone_mortar_herb_crusted_venison',
  'dish_14_lotus_leaf_glutinous_duck_parcel',
  'dish_15_white_jade_plate_rose_pastry_quartet',
  'dish_16_terracotta_pot_beef_brisket_turnip',
  'dish_17_silver_dome_black_pepper_steak',
  'dish_18_wooden_tub_clam_miso_clear_soup',
  'dish_19_enamel_tray_spiced_sausage_pretzel',
  'dish_20_glazed_dish_sweet_sour_carp',
  'dish_21_oak_tankard_amber_barley_ale',
  'dish_22_porcelain_flagon_damask_rose_wine',
  'dish_23_pewter_goblet_aged_berry_mead',
  'dish_24_brass_teapot_snow_spruce_herbal_tea'
]);

export const PROTECTED_FRIENDLY_CRITTER_ARCHETYPES_V19 = Object.freeze([
  'friendly_pet_companion',
  'homestead_honeybee_swarm',
  'bioluminescent_firefly_beetle',
  'town_cat',
  'town_dog',
  'almiraj_courier_snowball',
  'baleen_whale_calf',
  'myconid_sproutling'
]);

const PROTECTED_CRITTER_SET = new Set(PROTECTED_FRIENDLY_CRITTER_ARCHETYPES_V19);

export const CANONICAL_MARITIME_STATIONS = Object.freeze([
  'helm',
  'mainsail',
  'fore_jib_sail',
  'deck_shanty_bard',
  'port_ballista',
  'starboard_ballista',
  'bow_fishing',
  'crow_nest'
]);

const VALID_MARITIME_STATION_SET = new Set(CANONICAL_MARITIME_STATIONS);

export const VESSEL_CREW_MOUNT_OFFSETS_V19 = Object.freeze({
  helm: Object.freeze({ x: 0.0, y: 2.35, z: -6.4, defaultActionId: 'steer_ship_helm' }),
  mainsail: Object.freeze({ x: -1.45, y: 1.45, z: -0.6, defaultActionId: 'haul_sail_rope' }),
  fore_jib_sail: Object.freeze({ x: 1.45, y: 1.55, z: 4.8, defaultActionId: 'haul_sail_rope' }),
  crow_nest: Object.freeze({ x: 0.0, y: 11.2, z: 1.8, defaultActionId: 'crow_nest_lookout' }),
  deck_shanty_bard: Object.freeze({ x: 0.95, y: 2.25, z: -4.2, defaultActionId: 'strum_lute' }),
  port_ballista: Object.freeze({ x: -2.4, y: 1.5, z: 0.8, defaultActionId: 'aim_deck_ballista' }),
  starboard_ballista: Object.freeze({ x: 2.4, y: 1.5, z: 0.8, defaultActionId: 'aim_deck_ballista' }),
  bow_fishing: Object.freeze({ x: 0.0, y: 1.75, z: 7.4, defaultActionId: 'cast_fishing_rod' })
});

/* ============================================================================
 * 0. 确定性序列化、有限数消毒、FNV-1a 32位防篡改摘要与二进制/JSON双编码帧协议
 * ============================================================================ */

function safeFinite(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function clampNum(val, minVal, maxVal) {
  const n = safeFinite(val, minVal);
  return n < minVal ? minVal : n > maxVal ? maxVal : n;
}

function roundDeterministic(val, decimals = 4) {
  const factor = 10 ** decimals;
  return Math.round(safeFinite(val, 0) * factor) / factor;
}

function sanitizeHexColor(hexOrNum, fallback = '#b8860b') {
  if (typeof hexOrNum === 'number' && Number.isFinite(hexOrNum)) {
    const clamped = Math.max(0, Math.min(0xffffff, Math.floor(hexOrNum)));
    return `#${clamped.toString(16).padStart(6, '0')}`;
  }
  const raw = String(hexOrNum || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toLowerCase()}`;
  return fallback;
}

export function sanitizeDeterministicValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? roundDeterministic(value, 4) : 0;
  }
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeDeterministicValue(item));
  }
  if (value instanceof Map) {
    const sortedEntries = Array.from(value.entries()).sort(([a], [b]) =>
      String(a).localeCompare(String(b))
    );
    const obj = {};
    for (const [k, v] of sortedEntries) {
      obj[String(k)] = sanitizeDeterministicValue(v);
    }
    return obj;
  }
  if (value instanceof Set) {
    return Array.from(value)
      .map((v) => sanitizeDeterministicValue(v))
      .sort((a, b) => String(a).localeCompare(String(b)));
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    const out = {};
    for (const k of keys) {
      if (value[k] !== undefined && typeof value[k] !== 'function') {
        out[k] = sanitizeDeterministicValue(value[k]);
      }
    }
    return out;
  }
  return String(value);
}

export function canonicalizeJsonPayload(value) {
  return JSON.stringify(sanitizeDeterministicValue(value));
}

export function computeDeterministicFnv1a32(inputStr) {
  const str = typeof inputStr === 'string' ? inputStr : canonicalizeJsonPayload(inputStr);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

const WIRE_MAGIC_BYTES = Object.freeze([0x43, 0x4e, 0x31, 0x39]); // 'CN19'

const WIRE_COMPACT_KEY_ENC = Object.freeze({
  kind: 'k',
  protocol: 'v',
  roomId: 'r',
  peerId: 'p',
  fromPeerId: 'f',
  targetPeerId: 'g',
  seq: 'q',
  tick: 't',
  type: 'y',
  channel: 'c',
  timestampMs: 'm',
  payload: 'l',
  digest: 'd'
});

const WIRE_COMPACT_KEY_DEC = Object.freeze(
  Object.fromEntries(Object.entries(WIRE_COMPACT_KEY_ENC).map(([full, short]) => [short, full]))
);

const WIRE_TOKEN_DICT = Object.freeze([
  NETCODE_PROTOCOL_VERSION,
  NETCODE_CHANNELS.RELIABLE_ORDERED,
  NETCODE_CHANNELS.UNRELIABLE_FAST,
  NETCODE_MESSAGE_KINDS.COMMAND_ENVELOPE,
  NETCODE_MESSAGE_KINDS.AUTHORITATIVE_COMMIT,
  NETCODE_MESSAGE_KINDS.WORLD_SNAPSHOT_SYNC,
  NETCODE_COMMAND_TYPES.PEER_APPEARANCE_AND_FASHION_SYNC_V19,
  NETCODE_COMMAND_TYPES.MULTI_CREW_VESSEL_HELM_SAIL_SYNC,
  NETCODE_COMMAND_TYPES.SHARED_TABLETOP_DINING_SYNC,
  NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT,
  NETCODE_COMMAND_TYPES.TACTICAL_COMBAT_TURN_INTENT,
  NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE
]);

function compressEnvelopeForBinaryWire(frameObj) {
  if (!frameObj || typeof frameObj !== 'object' || Array.isArray(frameObj)) return frameObj;
  const out = {};
  for (const [k, val] of Object.entries(frameObj)) {
    const mappedK = WIRE_COMPACT_KEY_ENC[k] || k;
    if (
      typeof val === 'string' &&
      (k === 'protocol' || k === 'channel' || k === 'kind' || k === 'type')
    ) {
      const idx = WIRE_TOKEN_DICT.indexOf(val);
      out[mappedK] = idx >= 0 ? `~${idx}` : val;
    } else {
      out[mappedK] = val;
    }
  }
  return out;
}

function expandEnvelopeFromBinaryWire(compactObj) {
  if (!compactObj || typeof compactObj !== 'object' || Array.isArray(compactObj)) return compactObj;
  const out = {};
  for (const [shortK, val] of Object.entries(compactObj)) {
    const fullK = WIRE_COMPACT_KEY_DEC[shortK] || shortK;
    if (
      typeof val === 'string' &&
      val.startsWith('~') &&
      (fullK === 'protocol' || fullK === 'channel' || fullK === 'kind' || fullK === 'type')
    ) {
      const idx = Number.parseInt(val.slice(1), 10);
      out[fullK] = Number.isInteger(idx) && WIRE_TOKEN_DICT[idx] ? WIRE_TOKEN_DICT[idx] : val;
    } else {
      out[fullK] = val;
    }
  }
  return out;
}

export function encodeWireFrameBinary(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
  const compactView = compressEnvelopeForBinaryWire(frameObj);
  const jsonText = canonicalizeJsonPayload(compactView);
  const encoder = new TextEncoder();
  const bodyBytes = encoder.encode(jsonText);
  const checksumHex = computeDeterministicFnv1a32(jsonText);
  const checksumInt = Number.parseInt(checksumHex, 16) >>> 0;
  const out = new Uint8Array(9 + bodyBytes.length);
  out[0] = WIRE_MAGIC_BYTES[0];
  out[1] = WIRE_MAGIC_BYTES[1];
  out[2] = WIRE_MAGIC_BYTES[2];
  out[3] = WIRE_MAGIC_BYTES[3];
  out[4] = (channel === NETCODE_CHANNELS.UNRELIABLE_FAST ? 0x00 : 0x01) | 0x10;
  out[5] = (checksumInt >>> 24) & 0xff;
  out[6] = (checksumInt >>> 16) & 0xff;
  out[7] = (checksumInt >>> 8) & 0xff;
  out[8] = checksumInt & 0xff;
  out.set(bodyBytes, 9);
  return out;
}

export function decodeWireFrameBinary(rawFrame) {
  if (typeof rawFrame === 'string') {
    return {
      ok: true,
      encoding: NETCODE_WIRE_ENCODINGS.JSON,
      channel: NETCODE_CHANNELS.RELIABLE_ORDERED,
      frame: JSON.parse(rawFrame)
    };
  }
  let bytes = null;
  if (rawFrame instanceof Uint8Array) {
    bytes = rawFrame;
  } else if (rawFrame instanceof ArrayBuffer) {
    bytes = new Uint8Array(rawFrame);
  } else if (ArrayBuffer.isView(rawFrame)) {
    bytes = new Uint8Array(rawFrame.buffer, rawFrame.byteOffset, rawFrame.byteLength);
  }
  if (bytes) {
    if (
      bytes.length < 10 ||
      bytes[0] !== WIRE_MAGIC_BYTES[0] ||
      bytes[1] !== WIRE_MAGIC_BYTES[1] ||
      bytes[2] !== WIRE_MAGIC_BYTES[2] ||
      bytes[3] !== WIRE_MAGIC_BYTES[3]
    ) {
      return { ok: false, reasonCode: 'INVALID_BINARY_MAGIC' };
    }
    const channel =
      (bytes[4] & 0x01) === 0x00
        ? NETCODE_CHANNELS.UNRELIABLE_FAST
        : NETCODE_CHANNELS.RELIABLE_ORDERED;
    const isCompactDict = (bytes[4] & 0x10) !== 0;
    const expectedChecksum =
      (((bytes[5] << 24) >>> 0) + (bytes[6] << 16) + (bytes[7] << 8) + bytes[8]) >>> 0;
    const decoder = new TextDecoder();
    const jsonText = decoder.decode(bytes.subarray(9));
    const actualChecksum = Number.parseInt(computeDeterministicFnv1a32(jsonText), 16) >>> 0;
    if (expectedChecksum !== actualChecksum) {
      return { ok: false, reasonCode: 'BINARY_FRAME_CHECKSUM_MISMATCH' };
    }
    const parsed = JSON.parse(jsonText);
    return {
      ok: true,
      encoding: NETCODE_WIRE_ENCODINGS.BINARY,
      channel,
      frame: isCompactDict ? expandEnvelopeFromBinaryWire(parsed) : parsed
    };
  }
  if (rawFrame && typeof rawFrame === 'object') {
    return {
      ok: true,
      encoding: NETCODE_WIRE_ENCODINGS.JSON,
      channel: rawFrame.channel || NETCODE_CHANNELS.RELIABLE_ORDERED,
      frame: sanitizeDeterministicValue(rawFrame)
    };
  }
  return { ok: false, reasonCode: 'UNSUPPORTED_WIRE_PAYLOAD' };
}

export function lerpAngleShortestArc(fromRad, toRad, alpha) {
  const a = safeFinite(fromRad, 0);
  const b = safeFinite(toRad, 0);
  const t = clampNum(alpha, 0, 1);
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

/* ============================================================================
 * 1. 确定性动作指令信封 (DeterministicCommandEnvelope)
 * ============================================================================ */

export class DeterministicCommandEnvelope {
  constructor(spec = {}) {
    this.className = 'DeterministicCommandEnvelope';
    this.protocol = NETCODE_PROTOCOL_VERSION;
    this.roomId = String(spec.roomId || 'CINDER-01').trim();
    this.peerId = String(spec.peerId || 'peer_unknown').trim();
    this.seq = Math.max(1, Math.floor(safeFinite(spec.seq, 1)));
    this.tick = Math.max(0, Math.floor(safeFinite(spec.tick, 0)));
    this.type = String(spec.type || NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE).trim();
    this.channel =
      spec.channel ||
      (this.type === NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE
        ? NETCODE_CHANNELS.UNRELIABLE_FAST
        : NETCODE_CHANNELS.RELIABLE_ORDERED);
    this.timestampMs = Math.max(0, Math.round(safeFinite(spec.timestampMs, Date.now())));
    this.payload = sanitizeDeterministicValue(spec.payload || {});
    this.id = `${this.roomId}:${this.peerId}:${this.seq}`;
    this.digest = spec.digest ? String(spec.digest) : this.computeDigest();
  }

  computeDigest() {
    const signingView = {
      protocol: this.protocol,
      roomId: this.roomId,
      peerId: this.peerId,
      seq: this.seq,
      tick: this.tick,
      type: this.type,
      channel: this.channel,
      payload: this.payload
    };
    return computeDeterministicFnv1a32(signingView);
  }

  verifyIntegrity() {
    if (!this.peerId || !this.roomId || !this.type) return false;
    if (!Number.isInteger(this.seq) || this.seq < 1) return false;
    if (!Number.isInteger(this.tick) || this.tick < 0) return false;
    return this.digest === this.computeDigest();
  }

  toWireObject() {
    return {
      kind: NETCODE_MESSAGE_KINDS.COMMAND_ENVELOPE,
      protocol: this.protocol,
      roomId: this.roomId,
      peerId: this.peerId,
      seq: this.seq,
      tick: this.tick,
      type: this.type,
      channel: this.channel,
      timestampMs: this.timestampMs,
      payload: this.payload,
      digest: this.digest
    };
  }

  toBinaryFrame() {
    return encodeWireFrameBinary(this.toWireObject(), this.channel);
  }

  static fromWire(rawOrBinary) {
    const decoded = decodeWireFrameBinary(rawOrBinary);
    if (!decoded.ok || !decoded.frame) return null;
    const f = decoded.frame.envelope || decoded.frame;
    return new DeterministicCommandEnvelope(f);
  }
}

/* ============================================================================
 * 2. 标准可插拔传输层抽象 (MultiplayerTransportAdapterBase) 与四类传输实现
 * ============================================================================ */

export class MultiplayerTransportAdapterBase {
  constructor(options = {}) {
    this.className = 'MultiplayerTransportAdapterBase';
    this.id = String(options.id || `transport_${Math.random().toString(36).slice(2, 10)}`);
    this.transportKind = 'abstract_base';
    this.roomId = String(options.roomId || 'CINDER-01').trim();
    this.localPeerId = String(options.localPeerId || 'peer_local').trim();
    this.wireEncoding =
      options.wireEncoding === NETCODE_WIRE_ENCODINGS.BINARY
        ? NETCODE_WIRE_ENCODINGS.BINARY
        : NETCODE_WIRE_ENCODINGS.JSON;
    this.connected = false;
    this.state = 'DISCONNECTED';
    this.phase = 'disconnected';
    this._frameHandlers = new Set();
    this._peerStateHandlers = new Set();
    this._stateChangeHandlers = new Set();
    this.metrics = {
      framesSent: 0,
      framesReceived: 0,
      bytesSent: 0,
      bytesReceived: 0,
      reconnectAttempts: 0,
      lastRttMs: 0
    };
    this.networkProfile = {
      latencyMs: Math.max(0, safeFinite(options.latencyMs, 0)),
      jitterMs: Math.max(0, safeFinite(options.jitterMs, 0)),
      packetLossRate: clampNum(options.packetLossRate, 0, 0.95)
    };
  }

  onFrame(handler) {
    if (typeof handler === 'function') this._frameHandlers.add(handler);
    return () => this._frameHandlers.delete(handler);
  }

  onPeerStateChange(handler) {
    if (typeof handler === 'function') this._peerStateHandlers.add(handler);
    return () => this._peerStateHandlers.delete(handler);
  }

  onStateChange(handler) {
    if (typeof handler === 'function') this._stateChangeHandlers.add(handler);
    return () => this._stateChangeHandlers.delete(handler);
  }

  _setTransportState(nextState, nextPhase = null) {
    const prev = this.state;
    this.state = nextState;
    if (nextPhase) this.phase = nextPhase;
    this.connected = nextState === 'CONNECTED';
    if (prev !== nextState) {
      for (const fn of this._stateChangeHandlers) {
        fn(nextState, prev);
      }
    }
  }

  setSimulatedNetworkProfile(profile = {}) {
    this.networkProfile.latencyMs = Math.max(0, safeFinite(profile.latencyMs, 0));
    this.networkProfile.jitterMs = Math.max(0, safeFinite(profile.jitterMs, 0));
    this.networkProfile.packetLossRate = clampNum(profile.packetLossRate, 0, 0.95);
    return { ...this.networkProfile };
  }

  _emitFrame(frame, meta = {}) {
    this.metrics.framesReceived += 1;
    for (const fn of this._frameHandlers) {
      fn(frame, meta);
    }
  }

  _emitPeerState(event) {
    for (const fn of this._peerStateHandlers) {
      fn(event);
    }
  }

  _encodeOutbound(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    const payloadWithMeta = {
      ...frameObj,
      roomId: frameObj.roomId || this.roomId,
      fromPeerId: frameObj.fromPeerId || this.localPeerId,
      channel
    };
    if (this.wireEncoding === NETCODE_WIRE_ENCODINGS.BINARY) {
      const bin = encodeWireFrameBinary(payloadWithMeta, channel);
      this.metrics.framesSent += 1;
      this.metrics.bytesSent += bin.byteLength;
      return bin;
    }
    const txt = canonicalizeJsonPayload(payloadWithMeta);
    this.metrics.framesSent += 1;
    this.metrics.bytesSent += txt.length;
    return txt;
  }

  _decodeInbound(wireData) {
    if (wireData instanceof Uint8Array) {
      this.metrics.bytesReceived += wireData.byteLength;
    } else if (typeof wireData === 'string') {
      this.metrics.bytesReceived += wireData.length;
    }
    return decodeWireFrameBinary(wireData);
  }

  async connect(_options = {}) {
    this._setTransportState('CONNECTING', 'connecting');
    this._setTransportState('HANDSHAKING', 'handshaking');
    this._setTransportState('CONNECTED', 'connected');
    return { ok: true, transportKind: this.transportKind, roomId: this.roomId };
  }

  async disconnect() {
    this._setTransportState('DISCONNECTED', 'disconnected');
    return { ok: true };
  }

  async dispose() {
    await this.disconnect();
    this._frameHandlers.clear();
    this._peerStateHandlers.clear();
    this._stateChangeHandlers.clear();
  }

  sendToPeer(_targetPeerId, _frameObj, _channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    throw new Error('MultiplayerTransportAdapterBase.sendToPeer must be implemented by subclass');
  }

  broadcast(_frameObj, _channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    throw new Error('MultiplayerTransportAdapterBase.broadcast must be implemented by subclass');
  }

  getTransportDiagnostics() {
    return {
      id: this.id,
      className: this.className,
      transportKind: this.transportKind,
      roomId: this.roomId,
      localPeerId: this.localPeerId,
      connected: this.connected,
      wireEncoding: this.wireEncoding,
      metrics: { ...this.metrics }
    };
  }
}

/**
 * 2A. WebSocket 专用网关中继传输适配器
 * 支持标准房间握手、心跳保活、指数退避重连与断线期间可靠队列补发、二进制/JSON双帧编码
 */
export class WebSocketRelayTransportAdapter extends MultiplayerTransportAdapterBase {
  constructor(options = {}) {
    super({
      ...options,
      id: options.id || `ws_relay_${options.localPeerId || 'peer'}`
    });
    this.className = 'WebSocketRelayTransportAdapter';
    this.transportKind = 'websocket_relay';
    this.gatewayUrl = String(options.gatewayUrl || 'wss://relay.cinder-crown.invalid/v19/coop');
    this.WebSocketImpl =
      options.WebSocketImpl || (typeof WebSocket !== 'undefined' ? WebSocket : null);
    this.heartbeatIntervalMs = Math.max(1000, safeFinite(options.heartbeatIntervalMs, 5000));
    this.reconnectBaseDelayMs = Math.max(100, safeFinite(options.reconnectBaseDelayMs, 400));
    this.reconnectMaxDelayMs = Math.max(500, safeFinite(options.reconnectMaxDelayMs, 12000));
    this.maxReconnectAttempts = Math.max(0, Math.floor(safeFinite(options.maxReconnectAttempts, 8)));
    this.autoReconnect = options.autoReconnect !== false;

    this._socket = null;
    this._manualClose = false;
    this._heartbeatTimer = null;
    this._reconnectTimer = null;
    this._pendingReliableQueue = [];
    this._authToken = String(options.authToken || '');
  }

  computeBackoffDelayMs(attemptIndex = 0) {
    const exp = Math.min(10, Math.max(0, Math.floor(safeFinite(attemptIndex, 0))));
    const raw = this.reconnectBaseDelayMs * 2 ** exp;
    const deterministicJitter = ((exp * 73 + this.localPeerId.length * 19) % 120);
    return Math.min(this.reconnectMaxDelayMs, raw + deterministicJitter);
  }

  async connect(options = {}) {
    if (options.gatewayUrl) this.gatewayUrl = String(options.gatewayUrl);
    if (options.roomId) this.roomId = String(options.roomId);
    this._manualClose = false;

    if (!this.WebSocketImpl) {
      return {
        ok: false,
        reasonCode: 'WEBSOCKET_RUNTIME_UNAVAILABLE',
        gatewayUrl: this.gatewayUrl
      };
    }

    return new Promise((resolve) => {
      let settled = false;
      const urlWithRoom = `${this.gatewayUrl}${this.gatewayUrl.includes('?') ? '&' : '?'}room=${encodeURIComponent(this.roomId)}&peer=${encodeURIComponent(this.localPeerId)}`;
      const ws = new this.WebSocketImpl(urlWithRoom);
      ws.binaryType = 'arraybuffer';
      this._socket = ws;

      const onOpen = () => {
        this.connected = true;
        this._sendRawSocketFrame(
          {
            kind: NETCODE_MESSAGE_KINDS.HELLO_JOIN_ROOM,
            protocol: NETCODE_PROTOCOL_VERSION,
            roomId: this.roomId,
            fromPeerId: this.localPeerId,
            authToken: this._authToken,
            timestampMs: Date.now()
          },
          NETCODE_CHANNELS.RELIABLE_ORDERED
        );
        this._flushPendingReliableQueue();
        this._startHeartbeatLoop();
        this._emitPeerState({ type: 'transport_connected', peerId: this.localPeerId, roomId: this.roomId });
        if (!settled) {
          settled = true;
          resolve({ ok: true, transportKind: this.transportKind, roomId: this.roomId });
        }
      };

      const onMessage = (evt) => {
        const rawData = evt?.data !== undefined ? evt.data : evt;
        const decoded = this._decodeInbound(rawData);
        if (!decoded.ok || !decoded.frame) return;
        const f = decoded.frame;
        if (f.kind === NETCODE_MESSAGE_KINDS.HEARTBEAT_PING) {
          this._sendRawSocketFrame(
            {
              kind: NETCODE_MESSAGE_KINDS.HEARTBEAT_PONG,
              pingTimestampMs: f.timestampMs,
              timestampMs: Date.now()
            },
            NETCODE_CHANNELS.UNRELIABLE_FAST
          );
          return;
        }
        if (f.kind === NETCODE_MESSAGE_KINDS.HEARTBEAT_PONG && f.pingTimestampMs) {
          this.metrics.lastRttMs = Math.max(0, Date.now() - safeFinite(f.pingTimestampMs, Date.now()));
          return;
        }
        this._emitFrame(f, { channel: decoded.channel, encoding: decoded.encoding });
      };

      const onClose = () => {
        this.connected = false;
        this._stopHeartbeatLoop();
        this._emitPeerState({ type: 'transport_disconnected', peerId: this.localPeerId, roomId: this.roomId });
        if (!this._manualClose && this.autoReconnect) {
          this._scheduleReconnect();
        }
        if (!settled) {
          settled = true;
          resolve({ ok: false, reasonCode: 'WEBSOCKET_CLOSED_DURING_HANDSHAKE' });
        }
      };

      if (typeof ws.addEventListener === 'function') {
        ws.addEventListener('open', onOpen);
        ws.addEventListener('message', onMessage);
        ws.addEventListener('close', onClose);
        ws.addEventListener('error', () => {});
      } else {
        ws.onopen = onOpen;
        ws.onmessage = onMessage;
        ws.onclose = onClose;
      }
    });
  }

  _startHeartbeatLoop() {
    this._stopHeartbeatLoop();
    this._heartbeatTimer = setInterval(() => {
      if (!this.connected) return;
      this._sendRawSocketFrame(
        {
          kind: NETCODE_MESSAGE_KINDS.HEARTBEAT_PING,
          timestampMs: Date.now()
        },
        NETCODE_CHANNELS.UNRELIABLE_FAST
      );
    }, this.heartbeatIntervalMs);
    if (typeof this._heartbeatTimer?.unref === 'function') {
      this._heartbeatTimer.unref();
    }
  }

  _stopHeartbeatLoop() {
    if (this._heartbeatTimer) {
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
    }
  }

  _scheduleReconnect() {
    if (this._reconnectTimer) return;
    if (this.metrics.reconnectAttempts >= this.maxReconnectAttempts) {
      this._emitPeerState({
        type: 'transport_reconnect_exhausted',
        attempts: this.metrics.reconnectAttempts
      });
      return;
    }
    const delayMs = this.computeBackoffDelayMs(this.metrics.reconnectAttempts);
    this.metrics.reconnectAttempts += 1;
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      if (!this._manualClose) {
        this.connect();
      }
    }, delayMs);
    if (typeof this._reconnectTimer?.unref === 'function') {
      this._reconnectTimer.unref();
    }
  }

  _flushPendingReliableQueue() {
    if (!this.connected || !this._socket) return;
    while (this._pendingReliableQueue.length > 0) {
      const item = this._pendingReliableQueue.shift();
      this._sendRawSocketFrame(item.frame, NETCODE_CHANNELS.RELIABLE_ORDERED);
    }
  }

  _sendRawSocketFrame(frameObj, channel) {
    if (!this._socket || !this.connected) {
      if (channel === NETCODE_CHANNELS.RELIABLE_ORDERED) {
        this._pendingReliableQueue.push({ frame: frameObj, queuedAtMs: Date.now() });
      }
      return false;
    }
    const wire = this._encodeOutbound(frameObj, channel);
    this._socket.send(wire);
    return true;
  }

  sendToPeer(targetPeerId, frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    return this._sendRawSocketFrame({ ...frameObj, targetPeerId }, channel);
  }

  broadcast(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    return this._sendRawSocketFrame({ ...frameObj, targetPeerId: '*' }, channel);
  }

  async disconnect() {
    this._manualClose = true;
    this._stopHeartbeatLoop();
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    this.connected = false;
    if (this._socket && typeof this._socket.close === 'function') {
      this._socket.close();
    }
    this._socket = null;
    return { ok: true };
  }
}

/**
 * 2B. WebRTC P2P 双轨数据通道传输适配器
 * 双通道架构：
 *  - cinder_fast_pose: { ordered: false, maxRetransmits: 0 } 高频位置姿态/乐音低延迟通道
 *  - cinder_reliable_cmd: { ordered: true } 可靠有序交易/任务/装修/船员状态通道
 */
export class WebRTCPeerMeshTransportAdapter extends MultiplayerTransportAdapterBase {
  constructor(options = {}) {
    super({
      ...options,
      id: options.id || `webrtc_mesh_${options.localPeerId || 'peer'}`,
      wireEncoding: options.wireEncoding || NETCODE_WIRE_ENCODINGS.BINARY
    });
    this.className = 'WebRTCPeerMeshTransportAdapter';
    this.transportKind = 'webrtc_p2p_dual_channel';
    this.RTCPeerConnectionImpl =
      options.RTCPeerConnectionImpl ||
      (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null);
    this.iceServers = Array.isArray(options.iceServers)
      ? options.iceServers
      : [{ urls: 'stun:stun.l.google.com:19302' }];
    this._signalingSender = typeof options.onSignalingOut === 'function' ? options.onSignalingOut : null;
    this._peers = new Map(); // remotePeerId -> { pc, fastChannel, reliableChannel, readyFast, readyReliable }
  }

  static getDualChannelConfigs() {
    return Object.freeze({
      unreliableFast: Object.freeze({
        label: 'cinder_fast_pose',
        ordered: false,
        maxRetransmits: 0
      }),
      reliableOrdered: Object.freeze({
        label: 'cinder_reliable_cmd',
        ordered: true
      })
    });
  }

  onSignalingMessage(senderFn) {
    this._signalingSender = senderFn;
  }

  _ensurePeerEntry(remotePeerId, isInitiator = false) {
    if (this._peers.has(remotePeerId)) return this._peers.get(remotePeerId);
    if (!this.RTCPeerConnectionImpl) return null;

    const pc = new this.RTCPeerConnectionImpl({ iceServers: this.iceServers });
    const entry = {
      remotePeerId,
      pc,
      fastChannel: null,
      reliableChannel: null,
      readyFast: false,
      readyReliable: false
    };

    pc.onicecandidate = (evt) => {
      if (evt?.candidate && this._signalingSender) {
        this._signalingSender({
          kind: NETCODE_MESSAGE_KINDS.WEBRTC_SIGNAL_SDP_ICE,
          signalType: 'ice-candidate',
          roomId: this.roomId,
          fromPeerId: this.localPeerId,
          targetPeerId: remotePeerId,
          candidate: evt.candidate
        });
      }
    };

    const bindDataChannel = (dc, channelKind) => {
      if (!dc) return;
      dc.binaryType = 'arraybuffer';
      dc.onopen = () => {
        if (channelKind === NETCODE_CHANNELS.UNRELIABLE_FAST) entry.readyFast = true;
        else entry.readyReliable = true;
        this.connected = true;
        if (entry.readyReliable) {
          this._emitPeerState({ type: 'peer_datachannel_open', peerId: remotePeerId, channelKind });
        }
      };
      dc.onclose = () => {
        if (channelKind === NETCODE_CHANNELS.UNRELIABLE_FAST) entry.readyFast = false;
        else entry.readyReliable = false;
        this._emitPeerState({ type: 'peer_datachannel_closed', peerId: remotePeerId, channelKind });
      };
      dc.onmessage = (evt) => {
        const decoded = this._decodeInbound(evt?.data !== undefined ? evt.data : evt);
        if (decoded.ok && decoded.frame) {
          this._emitFrame(decoded.frame, {
            fromPeerId: remotePeerId,
            channel: channelKind,
            encoding: decoded.encoding
          });
        }
      };
    };

    if (isInitiator) {
      const cfgs = WebRTCPeerMeshTransportAdapter.getDualChannelConfigs();
      entry.fastChannel = pc.createDataChannel(cfgs.unreliableFast.label, {
        ordered: cfgs.unreliableFast.ordered,
        maxRetransmits: cfgs.unreliableFast.maxRetransmits
      });
      entry.reliableChannel = pc.createDataChannel(cfgs.reliableOrdered.label, {
        ordered: cfgs.reliableOrdered.ordered
      });
      bindDataChannel(entry.fastChannel, NETCODE_CHANNELS.UNRELIABLE_FAST);
      bindDataChannel(entry.reliableChannel, NETCODE_CHANNELS.RELIABLE_ORDERED);
    } else {
      pc.ondatachannel = (evt) => {
        const dc = evt?.channel;
        if (!dc) return;
        if (dc.label === 'cinder_fast_pose') {
          entry.fastChannel = dc;
          bindDataChannel(dc, NETCODE_CHANNELS.UNRELIABLE_FAST);
        } else {
          entry.reliableChannel = dc;
          bindDataChannel(dc, NETCODE_CHANNELS.RELIABLE_ORDERED);
        }
      };
    }

    this._peers.set(remotePeerId, entry);
    return entry;
  }

  async createOfferForPeer(remotePeerId) {
    const entry = this._ensurePeerEntry(remotePeerId, true);
    if (!entry) return { ok: false, reasonCode: 'WEBRTC_RUNTIME_UNAVAILABLE' };
    const offer = await entry.pc.createOffer();
    await entry.pc.setLocalDescription(offer);
    const signal = {
      kind: NETCODE_MESSAGE_KINDS.WEBRTC_SIGNAL_SDP_ICE,
      signalType: 'sdp-offer',
      roomId: this.roomId,
      fromPeerId: this.localPeerId,
      targetPeerId: remotePeerId,
      sdp: offer
    };
    if (this._signalingSender) this._signalingSender(signal);
    return { ok: true, signal };
  }

  async acceptOfferAndCreateAnswer(remotePeerId, remoteOfferSdp) {
    const entry = this._ensurePeerEntry(remotePeerId, false);
    if (!entry) return { ok: false, reasonCode: 'WEBRTC_RUNTIME_UNAVAILABLE' };
    await entry.pc.setRemoteDescription(remoteOfferSdp);
    const answer = await entry.pc.createAnswer();
    await entry.pc.setLocalDescription(answer);
    const signal = {
      kind: NETCODE_MESSAGE_KINDS.WEBRTC_SIGNAL_SDP_ICE,
      signalType: 'sdp-answer',
      roomId: this.roomId,
      fromPeerId: this.localPeerId,
      targetPeerId: remotePeerId,
      sdp: answer
    };
    if (this._signalingSender) this._signalingSender(signal);
    return { ok: true, signal };
  }

  async acceptAnswerFromPeer(remotePeerId, remoteAnswerSdp) {
    const entry = this._peers.get(remotePeerId);
    if (!entry) return { ok: false, reasonCode: 'UNKNOWN_PEER_CONNECTION' };
    await entry.pc.setRemoteDescription(remoteAnswerSdp);
    return { ok: true };
  }

  async addRemoteIceCandidate(remotePeerId, candidate) {
    const entry = this._peers.get(remotePeerId);
    if (!entry) return { ok: false, reasonCode: 'UNKNOWN_PEER_CONNECTION' };
    await entry.pc.addIceCandidate(candidate);
    return { ok: true };
  }

  sendToPeer(targetPeerId, frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    const entry = this._peers.get(targetPeerId);
    if (!entry) return false;
    const useFast =
      channel === NETCODE_CHANNELS.UNRELIABLE_FAST && entry.readyFast && entry.fastChannel;
    const dc = useFast ? entry.fastChannel : entry.reliableChannel;
    const isReady = useFast ? entry.readyFast : entry.readyReliable;
    if (!dc || !isReady) return false;
    const wire = this._encodeOutbound({ ...frameObj, targetPeerId }, channel);
    dc.send(wire);
    return true;
  }

  broadcast(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    let sentCount = 0;
    for (const remotePeerId of this._peers.keys()) {
      if (this.sendToPeer(remotePeerId, frameObj, channel)) {
        sentCount += 1;
      }
    }
    return sentCount > 0;
  }

  async disconnect() {
    for (const entry of this._peers.values()) {
      try {
        entry.fastChannel?.close?.();
        entry.reliableChannel?.close?.();
        entry.pc?.close?.();
      } catch (_err) {
        // Ignore cleanup errors on teardown
      }
    }
    this._peers.clear();
    this.connected = false;
    return { ok: true };
  }
}

/**
 * 2C. 本地多标签页免服务器 BroadcastChannel 实时联机传输适配器
 * 同一台机器打开两个浏览器页面输入同一房间号（如 CINDER-01）即可毫秒级自动发现并实时同步
 */
const FALLBACK_LOCAL_TAB_BUS_MAP = new Map(); // channelName -> Set<listener>

export class BroadcastChannelLocalCoopTransportAdapter extends MultiplayerTransportAdapterBase {
  constructor(options = {}) {
    super({
      ...options,
      id: options.id || `bc_local_${options.localPeerId || 'peer'}`
    });
    this.className = 'BroadcastChannelLocalCoopTransportAdapter';
    this.transportKind = 'broadcast_channel_local_coop';
    this.channelPrefix = String(options.channelPrefix || 'cinder_crown_v19_coop_');
    this._bc = null;
    this._fallbackListener = null;
    this.discoveredPeers = new Set();
  }

  _channelName() {
    return `${this.channelPrefix}${this.roomId}`;
  }

  async connect(options = {}) {
    if (options.roomId) this.roomId = String(options.roomId).trim();
    await this.disconnect();
    const chName = this._channelName();

    const handleIncoming = (rawWire) => {
      const decoded = this._decodeInbound(rawWire);
      if (!decoded.ok || !decoded.frame) return;
      const f = decoded.frame;
      if (f.fromPeerId === this.localPeerId) return;
      if (f.targetPeerId && f.targetPeerId !== '*' && f.targetPeerId !== this.localPeerId) return;

      if (f.fromPeerId && !this.discoveredPeers.has(f.fromPeerId)) {
        this.discoveredPeers.add(f.fromPeerId);
        this._emitPeerState({ type: 'peer_discovered', peerId: f.fromPeerId, roomId: this.roomId });
      }
      if (f.kind === NETCODE_MESSAGE_KINDS.PEER_ANNOUNCE_BEACON && f.replyWanted) {
        this.sendToPeer(
          f.fromPeerId,
          {
            kind: NETCODE_MESSAGE_KINDS.PEER_ANNOUNCE_BEACON,
            replyWanted: false,
            timestampMs: Date.now()
          },
          NETCODE_CHANNELS.RELIABLE_ORDERED
        );
      }
      this._emitFrame(f, {
        fromPeerId: f.fromPeerId,
        channel: decoded.channel,
        encoding: decoded.encoding
      });
    };

    if (typeof BroadcastChannel !== 'undefined') {
      this._bc = new BroadcastChannel(chName);
      this._bc.onmessage = (evt) => handleIncoming(evt.data);
    } else {
      if (!FALLBACK_LOCAL_TAB_BUS_MAP.has(chName)) {
        FALLBACK_LOCAL_TAB_BUS_MAP.set(chName, new Set());
      }
      this._fallbackListener = (wire) => handleIncoming(wire);
      FALLBACK_LOCAL_TAB_BUS_MAP.get(chName).add(this._fallbackListener);
    }

    this.connected = true;
    this.broadcast(
      {
        kind: NETCODE_MESSAGE_KINDS.PEER_ANNOUNCE_BEACON,
        replyWanted: true,
        timestampMs: Date.now()
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );
    return { ok: true, transportKind: this.transportKind, roomId: this.roomId };
  }

  _postWire(wire) {
    if (!this.connected) return false;
    if (this._bc) {
      this._bc.postMessage(wire);
      return true;
    }
    const bus = FALLBACK_LOCAL_TAB_BUS_MAP.get(this._channelName());
    if (!bus) return false;
    for (const listener of bus) {
      if (listener !== this._fallbackListener) {
        listener(wire);
      }
    }
    return true;
  }

  sendToPeer(targetPeerId, frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    const wire = this._encodeOutbound({ ...frameObj, targetPeerId }, channel);
    return this._postWire(wire);
  }

  broadcast(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    const wire = this._encodeOutbound({ ...frameObj, targetPeerId: '*' }, channel);
    return this._postWire(wire);
  }

  async disconnect() {
    if (this.connected) {
      this.broadcast(
        {
          kind: NETCODE_MESSAGE_KINDS.PEER_LEAVE_NOTICE,
          timestampMs: Date.now()
        },
        NETCODE_CHANNELS.RELIABLE_ORDERED
      );
    }
    if (this._bc) {
      this._bc.close();
      this._bc = null;
    }
    if (this._fallbackListener) {
      const bus = FALLBACK_LOCAL_TAB_BUS_MAP.get(this._channelName());
      bus?.delete(this._fallbackListener);
      this._fallbackListener = null;
    }
    this.discoveredPeers.clear();
    this.connected = false;
    return { ok: true };
  }
}

/**
 * 2D. 内存回环多端联机交换机与传输适配器 (InMemoryRoomHub & InMemoryLoopbackTransportAdapter)
 * 支撑零外部进程依赖的多实例 Host + N Clients 确定性联机验证与同屏分屏合作
 */
export class InMemoryRoomHub {
  constructor(id = 'default_in_memory_hub') {
    this.className = 'InMemoryRoomHub';
    this.id = String(id);
    this.rooms = new Map(); // roomId -> Map<peerId, InMemoryLoopbackTransportAdapter>
    this._dropCounter = 0;
  }

  registerAdapter(roomId, peerId, adapter) {
    const rKey = String(roomId || 'CINDER-01').trim();
    if (!this.rooms.has(rKey)) {
      this.rooms.set(rKey, new Map());
    }
    const peerMap = this.rooms.get(rKey);
    peerMap.set(peerId, adapter);
    for (const [otherId, otherAdapter] of peerMap.entries()) {
      if (otherId !== peerId) {
        otherAdapter._notifyPeerPresence('peer_joined_hub', peerId);
        adapter._notifyPeerPresence('peer_joined_hub', otherId);
      }
    }
  }

  unregisterAdapter(roomId, peerId) {
    const rKey = String(roomId || 'CINDER-01').trim();
    const peerMap = this.rooms.get(rKey);
    if (!peerMap) return;
    peerMap.delete(peerId);
    for (const otherAdapter of peerMap.values()) {
      otherAdapter._notifyPeerPresence('peer_left_hub', peerId);
    }
    if (peerMap.size === 0) {
      this.rooms.delete(rKey);
    }
  }

  routeWireFrame(roomId, fromPeerId, targetPeerId, wireData, channel, senderProfile) {
    const rKey = String(roomId || 'CINDER-01').trim();
    const peerMap = this.rooms.get(rKey);
    if (!peerMap) return 0;

    let delivered = 0;
    for (const [destPeerId, destAdapter] of peerMap.entries()) {
      if (destPeerId === fromPeerId) continue;
      if (targetPeerId && targetPeerId !== '*' && destPeerId !== targetPeerId) continue;
      if (!destAdapter.connected) continue;

      // Packet loss simulation ONLY applies to UNRELIABLE_FAST channel
      if (
        channel === NETCODE_CHANNELS.UNRELIABLE_FAST &&
        senderProfile?.packetLossRate > 0
      ) {
        this._dropCounter = (this._dropCounter + 1) % 1000;
        const threshold = Math.floor(senderProfile.packetLossRate * 1000);
        if ((this._dropCounter * 137) % 1000 < threshold) {
          continue;
        }
      }

      const delayMs =
        channel === NETCODE_CHANNELS.UNRELIABLE_FAST
          ? Math.max(0, safeFinite(senderProfile?.latencyMs, 0))
          : 0;

      if (delayMs > 0) {
        setTimeout(() => {
          if (destAdapter.connected) {
            destAdapter._receiveFromHub(fromPeerId, wireData, channel);
          }
        }, delayMs);
      } else {
        destAdapter._receiveFromHub(fromPeerId, wireData, channel);
      }
      delivered += 1;
    }
    return delivered;
  }
}

export const GLOBAL_IN_MEMORY_ROOM_HUB = new InMemoryRoomHub('global_cinder_v19_room_hub');

export class InMemoryLoopbackTransportAdapter extends MultiplayerTransportAdapterBase {
  constructor(options = {}) {
    super({
      ...options,
      id: options.id || `mem_loopback_${options.localPeerId || 'peer'}`,
      wireEncoding: options.wireEncoding || NETCODE_WIRE_ENCODINGS.BINARY
    });
    this.className = 'InMemoryLoopbackTransportAdapter';
    this.transportKind = 'in_memory_loopback';
    this.hub = options.hub instanceof InMemoryRoomHub ? options.hub : GLOBAL_IN_MEMORY_ROOM_HUB;
  }

  async connect(options = {}) {
    if (options.roomId) this.roomId = String(options.roomId).trim();
    this.connected = true;
    this.hub.registerAdapter(this.roomId, this.localPeerId, this);
    return { ok: true, transportKind: this.transportKind, roomId: this.roomId };
  }

  _notifyPeerPresence(type, remotePeerId) {
    this._emitPeerState({ type, peerId: remotePeerId, roomId: this.roomId });
  }

  _receiveFromHub(fromPeerId, wireData, channel) {
    const decoded = this._decodeInbound(wireData);
    if (!decoded.ok || !decoded.frame) return;
    this._emitFrame(decoded.frame, {
      fromPeerId,
      channel: decoded.channel || channel,
      encoding: decoded.encoding
    });
  }

  sendToPeer(targetPeerId, frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    if (!this.connected) return false;
    const wire = this._encodeOutbound({ ...frameObj, targetPeerId }, channel);
    return (
      this.hub.routeWireFrame(
        this.roomId,
        this.localPeerId,
        targetPeerId,
        wire,
        channel,
        this.networkProfile
      ) > 0
    );
  }

  broadcast(frameObj, channel = NETCODE_CHANNELS.RELIABLE_ORDERED) {
    if (!this.connected) return false;
    const wire = this._encodeOutbound({ ...frameObj, targetPeerId: '*' }, channel);
    this.hub.routeWireFrame(this.roomId, this.localPeerId, '*', wire, channel, this.networkProfile);
    return true;
  }

  async disconnect() {
    if (this.connected) {
      this.hub.unregisterAdapter(this.roomId, this.localPeerId);
    }
    this.connected = false;
    return { ok: true };
  }
}

/* ============================================================================
 * 2E. V19 捏脸五官 + 7部位双通道36色时装 + 背挂乐器 <380B 紧凑同步编解码器
 *     与 多乐器合奏节拍时钟对齐缓冲器 (BardicEnsembleJitterBuffer)
 * ============================================================================ */

const DYE_BY_ID_MAP = new Map(CANONICAL_36_NATURAL_DYE_PALETTE_V19.map((d) => [d.id, d]));
const DYE_BY_HEX_MAP = new Map(
  CANONICAL_36_NATURAL_DYE_PALETTE_V19.map((d) => [d.hex.toLowerCase(), d])
);

function resolveDyeEntryV19(dyeIdOrIdxOrHex, fallbackIdx = 1) {
  if (typeof dyeIdOrIdxOrHex === 'number' && Number.isFinite(dyeIdOrIdxOrHex)) {
    const idx = clampNum(
      Math.floor(dyeIdOrIdxOrHex),
      0,
      CANONICAL_36_NATURAL_DYE_PALETTE_V19.length - 1
    );
    return CANONICAL_36_NATURAL_DYE_PALETTE_V19[idx];
  }
  const s = String(dyeIdOrIdxOrHex || '').trim();
  if (DYE_BY_ID_MAP.has(s)) return DYE_BY_ID_MAP.get(s);
  const normHex = s.startsWith('#') ? s.toLowerCase() : `#${s.toLowerCase()}`;
  if (DYE_BY_HEX_MAP.has(normHex)) return DYE_BY_HEX_MAP.get(normHex);
  return CANONICAL_36_NATURAL_DYE_PALETTE_V19[clampNum(fallbackIdx, 0, 35)];
}

function stripHash6(hex, fallback = 'e8bfa2') {
  return sanitizeHexColor(hex, `#${fallback}`).slice(1);
}

/**
 * Compresses full or incremental V19 peer appearance (faceMorphSpec + 7 dual-dye fashion slots
 * + backSlungInstrumentId) into an ultra-compact wire payload guaranteed < 380 Bytes.
 */
export function encodePeerAppearanceAndFashionSyncV19(appearanceSpec = {}, options = {}) {
  const isDelta = options.mode === 'delta';
  const fm = appearanceSpec.faceMorphSpec || appearanceSpec.faceSculpt || {};
  const out = { v: 19, m: isDelta ? 'd' : 'f' };

  if (appearanceSpec.displayNameZh) {
    out.n = String(appearanceSpec.displayNameZh).slice(0, 12);
  }

  if (!isDelta || appearanceSpec.faceMorphSpec || appearanceSpec.faceSculpt) {
    const raceIdx = Math.max(0, CANONICAL_17_PLAYABLE_RACES_V19.indexOf(String(fm.raceId || 'human')));
    const faceIdx = Math.max(
      0,
      CANONICAL_8_FACE_SHAPES_V19.indexOf(String(fm.faceShapeId || 'oval_balanced'))
    );
    const hairIdx = Math.max(
      0,
      CANONICAL_20_HAIRSTYLES_V19.indexOf(String(fm.hairStyleId || 'hair_01_braided_ranger'))
    );
    const buildIdx = Math.max(
      0,
      CANONICAL_4_PHYSIQUE_BUILDS_V19.indexOf(String(fm.physiqueBuild || 'balanced'))
    );
    out.f = [
      raceIdx,
      faceIdx,
      hairIdx,
      buildIdx,
      Math.round(clampNum(fm.heightScale ?? 1.0, 0.82, 1.18) * 100),
      Math.round(clampNum(fm.jawWidth ?? 0.5, 0, 1) * 100),
      Math.round(clampNum(fm.browHeight ?? 0.5, 0, 1) * 100),
      Math.round(clampNum(fm.noseBridge ?? 0.5, 0, 1) * 100),
      Math.round(clampNum(fm.eyeSpacing ?? 0.5, 0, 1) * 100),
      stripHash6(fm.skinToneHex, 'e8bfa2'),
      stripHash6(fm.hairColorHex, '3b281e'),
      stripHash6(fm.eyeColorHex, '2e6f95')
    ].join(',');
  }

  const slotsIn = appearanceSpec.fashionSlots || {};
  const slotSegments = [];
  for (let sIdx = 0; sIdx < CANONICAL_7_FASHION_SLOTS.length; sIdx++) {
    const slotKey = CANONICAL_7_FASHION_SLOTS[sIdx];
    const entry = slotsIn[slotKey];
    if (!entry) {
      if (!isDelta) {
        slotSegments.push(`${sIdx}:std:1:7`);
      }
      continue;
    }
    const pDye = resolveDyeEntryV19(
      entry.primaryDyeId ?? entry.primaryDyeIndex ?? entry.primaryDyeHex,
      1
    );
    const sDye = resolveDyeEntryV19(
      entry.secondaryDyeId ?? entry.secondaryDyeIndex ?? entry.secondaryDyeHex,
      7
    );
    const rawItem = String(entry.itemId || 'std');
    const compactItemCode =
      rawItem === `attire_${slotKey}` || rawItem === `arm_${slotKey}`
        ? '@'
        : rawItem
            .replace(/^(arm_|attire_|garment_|fashion_|tool_)/, '')
            .replace(/[|:]/g, '')
            .slice(0, 10);
    slotSegments.push(`${sIdx}:${compactItemCode}:${pDye.index}:${sDye.index}`);
  }
  if (slotSegments.length > 0) {
    out.s = slotSegments.join('|');
  }

  if (appearanceSpec.backSlungInstrumentId !== undefined || !isDelta) {
    const instRaw = String(appearanceSpec.backSlungInstrumentId || 'pearwood_lute');
    const instIdx = CANONICAL_ENSEMBLE_INSTRUMENTS_V19.indexOf(instRaw);
    out.b = instIdx >= 0 ? instIdx : instRaw.slice(0, 12);
  }

  return out;
}

export function measureEncodedAppearancePacketBytes(compactPacketOrEnvelope) {
  const json = canonicalizeJsonPayload(compactPacketOrEnvelope);
  return new TextEncoder().encode(json).byteLength;
}

export function decodePeerAppearanceAndFashionSyncV19(compactOrFull = {}, prevAppearance = null) {
  const base = prevAppearance
    ? sanitizeDeterministicValue(prevAppearance)
    : createDefaultPeerAppearance('peer_unknown', '远征同伴');

  if (!compactOrFull || typeof compactOrFull !== 'object') return base;

  if (compactOrFull.v === 19) {
    if (compactOrFull.n) {
      base.displayNameZh = String(compactOrFull.n).slice(0, 24);
    }
    const fArr =
      typeof compactOrFull.f === 'string'
        ? compactOrFull.f.split(',')
        : Array.isArray(compactOrFull.f)
          ? compactOrFull.f
          : null;
    if (fArr && fArr.length >= 12) {
      const f = [
        Number(fArr[0]),
        Number(fArr[1]),
        Number(fArr[2]),
        Number(fArr[3]),
        Number(fArr[4]),
        Number(fArr[5]),
        Number(fArr[6]),
        Number(fArr[7]),
        Number(fArr[8]),
        fArr[9],
        fArr[10],
        fArr[11]
      ];
      const raceId =
        CANONICAL_17_PLAYABLE_RACES_V19[
          clampNum(f[0], 0, CANONICAL_17_PLAYABLE_RACES_V19.length - 1)
        ];
      const faceShapeId =
        CANONICAL_8_FACE_SHAPES_V19[clampNum(f[1], 0, CANONICAL_8_FACE_SHAPES_V19.length - 1)];
      const hairStyleId =
        CANONICAL_20_HAIRSTYLES_V19[clampNum(f[2], 0, CANONICAL_20_HAIRSTYLES_V19.length - 1)];
      const physiqueBuild =
        CANONICAL_4_PHYSIQUE_BUILDS_V19[
          clampNum(f[3], 0, CANONICAL_4_PHYSIQUE_BUILDS_V19.length - 1)
        ];
      const heightScale = roundDeterministic(clampNum(safeFinite(f[4], 100) / 100, 0.82, 1.18), 2);
      const jawWidth = roundDeterministic(clampNum(safeFinite(f[5], 50) / 100, 0, 1), 2);
      const browHeight = roundDeterministic(clampNum(safeFinite(f[6], 50) / 100, 0, 1), 2);
      const noseBridge = roundDeterministic(clampNum(safeFinite(f[7], 50) / 100, 0, 1), 2);
      const eyeSpacing = roundDeterministic(clampNum(safeFinite(f[8], 50) / 100, 0, 1), 2);
      const skinToneHex = sanitizeHexColor(`#${f[9]}`, '#e8bfa2');
      const hairColorHex = sanitizeHexColor(`#${f[10]}`, '#3b281e');
      const eyeColorHex = sanitizeHexColor(`#${f[11]}`, '#2e6f95');

      base.faceMorphSpec = {
        raceId,
        faceShapeId,
        hairStyleId,
        physiqueBuild,
        heightScale,
        jawWidth,
        browHeight,
        noseBridge,
        eyeSpacing,
        skinToneHex,
        hairColorHex,
        eyeColorHex
      };
      base.faceSculpt = {
        jawWidth,
        browHeight,
        noseBridge,
        eyeSpacing,
        skinToneHex,
        hairStyleId,
        hairColorHex,
        eyeColorHex,
        raceId,
        faceShapeId,
        heightScale,
        physiqueBuild
      };
    }
    const slotList =
      typeof compactOrFull.s === 'string'
        ? compactOrFull.s.split('|').map((seg) => seg.split(':'))
        : Array.isArray(compactOrFull.s)
          ? compactOrFull.s
          : [];
    for (const tup of slotList) {
      if (!Array.isArray(tup) || tup.length < 4) continue;
      const slotIdx = clampNum(Number(tup[0]), 0, 6);
      const slotKey = CANONICAL_7_FASHION_SLOTS[slotIdx];
      const pDye = resolveDyeEntryV19(Number(tup[2]), 1);
      const sDye = resolveDyeEntryV19(Number(tup[3]), 7);
      const rawCode = String(tup[1] || 'std');
      base.fashionSlots[slotKey] = {
        itemId: rawCode === '@' ? `attire_${slotKey}` : rawCode,
        primaryDyeId: pDye.id,
        secondaryDyeId: sDye.id,
        primaryDyeHex: pDye.hex,
        secondaryDyeHex: sDye.hex
      };
    }
    if (compactOrFull.b !== undefined) {
      base.backSlungInstrumentId =
        typeof compactOrFull.b === 'number'
          ? CANONICAL_ENSEMBLE_INSTRUMENTS_V19[
              clampNum(compactOrFull.b, 0, CANONICAL_ENSEMBLE_INSTRUMENTS_V19.length - 1)
            ]
          : String(compactOrFull.b || '');
    }
    return base;
  }

  const encoded = encodePeerAppearanceAndFashionSyncV19(compactOrFull, {
    mode: compactOrFull.mode === 'delta' ? 'delta' : 'full'
  });
  return decodePeerAppearanceAndFashionSyncV19(encoded, base);
}

/**
 * 多乐器低抖动合奏节拍时钟对齐缓冲器 (BardicEnsembleJitterBuffer)
 * 基于房间逻辑节拍时间戳 (roomBeatTickMs) 量化消除网络微抖动，确保同拍音符 0.00ms 零偏差齐鸣。
 */
export class BardicEnsembleJitterBuffer {
  constructor(options = {}) {
    this.className = 'BardicEnsembleJitterBuffer';
    this.ensembleId = String(options.ensembleId || 'tavern_or_deck_quartet').trim();
    this.tempoBpm = clampNum(options.tempoBpm ?? 120, 40, 240);
    this.subdivisionPerBeat = clampNum(Math.floor(safeFinite(options.subdivisionPerBeat, 4)), 1, 8);
    this.jitterHoldWindowMs = clampNum(options.jitterHoldWindowMs ?? 80, 20, 260);
    this.maxLateToleranceMs = clampNum(options.maxLateToleranceMs ?? 180, 40, 500);
    this.roomClockOffsetMs = safeFinite(options.roomClockOffsetMs, 0);

    this._pendingQueue = [];
    this._seenNoteKeys = new Set();
    this._releasedHistory = [];
    this.stats = {
      ingestedNotes: 0,
      alignedNotesReleased: 0,
      alignedQuartetChords: 0,
      droppedStaleNotes: 0,
      correctedJitterTotalMs: 0
    };
  }

  getGridStepMs() {
    return roundDeterministic(60000 / (this.tempoBpm * this.subdivisionPerBeat), 4);
  }

  setTempoBpm(newBpm) {
    this.tempoBpm = clampNum(newBpm, 40, 240);
    return this.getGridStepMs();
  }

  syncRoomClockOffset(localClockMs, authoritativeRoomClockMs) {
    const measuredOffset = safeFinite(authoritativeRoomClockMs, 0) - safeFinite(localClockMs, 0);
    this.roomClockOffsetMs = roundDeterministic(
      this.roomClockOffsetMs * 0.6 + measuredOffset * 0.4,
      3
    );
    return this.roomClockOffsetMs;
  }

  quantizeBeatTimestamp(rawRoomBeatTickMs) {
    const stepMs = this.getGridStepMs();
    const beatSlotIndex = Math.max(0, Math.round(safeFinite(rawRoomBeatTickMs, 0) / stepMs));
    const alignedRoomBeatTickMs = roundDeterministic(beatSlotIndex * stepMs, 3);
    const jitterCorrectionMs = roundDeterministic(
      Math.abs(safeFinite(rawRoomBeatTickMs, 0) - alignedRoomBeatTickMs),
      3
    );
    return { beatSlotIndex, alignedRoomBeatTickMs, jitterCorrectionMs, stepMs };
  }

  ingestNotePacket(notePacket = {}, arrivalRoomClockMs = null) {
    const peerId = String(notePacket.peerId || 'peer_unknown').trim();
    const instrumentId = String(notePacket.instrumentId || 'pearwood_lute').trim();
    const midiNote = clampNum(Math.floor(safeFinite(notePacket.midiNote, 60)), 21, 108);
    const velocity = roundDeterministic(clampNum(notePacket.velocity ?? 0.85, 0.05, 1.0), 3);
    const rawBeatMs = safeFinite(
      notePacket.roomBeatTickMs ?? notePacket.timestampMs,
      safeFinite(arrivalRoomClockMs, 0)
    );
    const q = this.quantizeBeatTimestamp(rawBeatMs);
    const dedupKey = String(
      notePacket.noteEventId || `${peerId}:${instrumentId}:${q.beatSlotIndex}:${midiNote}`
    );
    if (this._seenNoteKeys.has(dedupKey)) {
      return { ok: false, duplicate: true, dedupKey };
    }
    this._seenNoteKeys.add(dedupKey);
    if (this._seenNoteKeys.size > 512) {
      const oldest = this._seenNoteKeys.values().next().value;
      this._seenNoteKeys.delete(oldest);
    }

    const scheduledPlaybackClockMs = roundDeterministic(
      q.alignedRoomBeatTickMs + this.jitterHoldWindowMs,
      3
    );
    const nowRoomMs =
      arrivalRoomClockMs !== null ? safeFinite(arrivalRoomClockMs, rawBeatMs) : rawBeatMs;

    if (nowRoomMs - scheduledPlaybackClockMs > this.maxLateToleranceMs) {
      this.stats.droppedStaleNotes += 1;
      return {
        ok: false,
        droppedLate: true,
        latenessMs: roundDeterministic(nowRoomMs - scheduledPlaybackClockMs, 3)
      };
    }

    const entry = {
      noteEventId: dedupKey,
      peerId,
      instrumentId,
      midiNote,
      velocity,
      rawRoomBeatTickMs: roundDeterministic(rawBeatMs, 3),
      beatSlotIndex: q.beatSlotIndex,
      alignedRoomBeatTickMs: q.alignedRoomBeatTickMs,
      scheduledPlaybackClockMs,
      jitterCorrectionMs: q.jitterCorrectionMs
    };

    this._pendingQueue.push(entry);
    this._pendingQueue.sort(
      (a, b) =>
        a.scheduledPlaybackClockMs - b.scheduledPlaybackClockMs ||
        a.peerId.localeCompare(b.peerId)
    );

    this.stats.ingestedNotes += 1;
    this.stats.correctedJitterTotalMs = roundDeterministic(
      this.stats.correctedJitterTotalMs + q.jitterCorrectionMs,
      3
    );

    return { ok: true, scheduled: entry };
  }

  flushDueAlignedNotes(currentRoomClockMs) {
    const cutoffMs = safeFinite(currentRoomClockMs, 0);
    const releasedNotes = [];
    while (
      this._pendingQueue.length > 0 &&
      this._pendingQueue[0].scheduledPlaybackClockMs <= cutoffMs
    ) {
      releasedNotes.push(this._pendingQueue.shift());
    }

    const chordMap = new Map();
    for (const n of releasedNotes) {
      if (!chordMap.has(n.beatSlotIndex)) {
        chordMap.set(n.beatSlotIndex, []);
      }
      chordMap.get(n.beatSlotIndex).push(n);
      this._releasedHistory.push(n);
    }
    if (this._releasedHistory.length > 64) {
      this._releasedHistory.splice(0, this._releasedHistory.length - 64);
    }

    const alignedChordGroups = [];
    let maxIntraBeatSkewMs = 0;
    for (const [beatSlotIndex, notes] of chordMap.entries()) {
      const playbackTimes = notes.map((item) => item.scheduledPlaybackClockMs);
      const skew = Math.max(...playbackTimes) - Math.min(...playbackTimes);
      if (skew > maxIntraBeatSkewMs) maxIntraBeatSkewMs = skew;
      const distinctInstruments = new Set(notes.map((item) => item.instrumentId));
      if (distinctInstruments.size >= 4) {
        this.stats.alignedQuartetChords += 1;
      }
      alignedChordGroups.push({
        beatSlotIndex,
        scheduledPlaybackClockMs: notes[0].scheduledPlaybackClockMs,
        performerCount: new Set(notes.map((item) => item.peerId)).size,
        distinctInstrumentCount: distinctInstruments.size,
        instruments: Array.from(distinctInstruments),
        intraBeatSkewMs: roundDeterministic(skew, 4),
        notes
      });
    }

    this.stats.alignedNotesReleased += releasedNotes.length;

    return {
      releasedNotes,
      alignedChordGroups,
      maxIntraBeatSkewMs: roundDeterministic(maxIntraBeatSkewMs, 4),
      pendingCount: this._pendingQueue.length
    };
  }
}

function mapInstrumentToAvatarAction(instrumentId = '') {
  const norm = String(instrumentId).toLowerCase();
  if (norm.includes('flute')) return 'play_flute';
  if (norm.includes('violin')) return 'bow_spruce_violin';
  if (norm.includes('drum')) return 'beat_wardrum';
  return 'strum_lute';
}

/* ============================================================================
 * 3. 主客权威分离与确定性动作指令总线 (AuthoritativeRoomSession)
 * ============================================================================ */

function createDefaultPeerAppearance(peerId, displayNameZh = '远征同伴') {
  return {
    peerId,
    displayNameZh,
    backSlungInstrumentId: 'pearwood_lute',
    faceMorphSpec: {
      raceId: 'human',
      faceShapeId: 'oval_balanced',
      hairStyleId: 'hair_01_braided_ranger',
      physiqueBuild: 'balanced',
      heightScale: 1.0,
      jawWidth: 0.5,
      browHeight: 0.5,
      noseBridge: 0.5,
      eyeSpacing: 0.5,
      skinToneHex: '#e8bfa2',
      hairColorHex: '#3b281e',
      eyeColorHex: '#2e6f95'
    },
    faceSculpt: {
      jawWidth: 0.5,
      browHeight: 0.5,
      noseBridge: 0.5,
      eyeSpacing: 0.5,
      skinToneHex: '#e8bfa2',
      hairStyleId: 'hair_01_braided_ranger',
      hairColorHex: '#3b281e',
      eyeColorHex: '#2e6f95',
      raceId: 'human',
      faceShapeId: 'oval_balanced',
      heightScale: 1.0,
      physiqueBuild: 'balanced'
    },
    fashionSlots: {
      headgear: {
        itemId: 'ranger_hood',
        primaryDyeId: 'dye_04_woad_indigo',
        secondaryDyeId: 'dye_08_saffron_amber',
        primaryDyeHex: '#264653',
        secondaryDyeHex: '#d4a454'
      },
      chest_tunic: {
        itemId: 'brigandine',
        primaryDyeId: 'dye_02_walnut_umber',
        secondaryDyeId: 'dye_08_saffron_amber',
        primaryDyeHex: '#5c3a21',
        secondaryDyeHex: '#d4a454'
      },
      leg_breeches: {
        itemId: 'breeches',
        primaryDyeId: 'dye_10_charcoal_obsidian',
        secondaryDyeId: 'dye_17_oak_bark_tan',
        primaryDyeHex: '#232629',
        secondaryDyeHex: '#8c6a3b'
      },
      boots: {
        itemId: 'boots',
        primaryDyeId: 'dye_02_walnut_umber',
        secondaryDyeId: 'dye_33_bronze_filigree',
        primaryDyeHex: '#5c3a21',
        secondaryDyeHex: '#a37b45'
      },
      gloves: {
        itemId: 'gloves',
        primaryDyeId: 'dye_02_walnut_umber',
        secondaryDyeId: 'dye_08_saffron_amber',
        primaryDyeHex: '#5c3a21',
        secondaryDyeHex: '#d4a454'
      },
      cloak_cape: {
        itemId: 'cloak',
        primaryDyeId: 'dye_22_chestnut_russet',
        secondaryDyeId: 'dye_36_gilded_sun_gold',
        primaryDyeHex: '#7c2d12',
        secondaryDyeHex: '#eab308'
      },
      waist_accessory: {
        itemId: 'lantern',
        primaryDyeId: 'dye_12_ochre_terracotta',
        secondaryDyeId: 'dye_29_wheat_cream',
        primaryDyeHex: '#bc6c25',
        secondaryDyeHex: '#f2cc8f'
      }
    }
  };
}

function createDefaultPeerTransform(slotIndex = 0) {
  return {
    x: roundDeterministic(slotIndex * 1.8, 4),
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yawRad: 0,
    pitchRad: 0,
    actionId: 'idle_breathe',
    heldToolId: '',
    shipParentId: '',
    localDeckOffset: { x: 0, y: 0, z: 0 }
  };
}

export class AuthoritativeRoomSession {
  constructor(options = {}) {
    this.className = 'AuthoritativeRoomSession';
    this.roomId = String(options.roomId || 'CINDER-01').trim();
    this.localPeerId = String(options.localPeerId || 'peer_host').trim();
    this.displayNameZh = String(options.displayNameZh || this.localPeerId).trim();
    this._configuredRole =
      options.role === 'host' || options.isHost === true
        ? 'host'
        : options.role === 'client' || options.isHost === false
          ? 'client'
          : 'offline';
    this.role = this._configuredRole === 'offline' ? 'offline' : this._configuredRole;
    this.isHost = this._configuredRole === 'host';
    this.state = 'DISCONNECTED';
    this.phase = 'disconnected';
    this._initialOptions = { ...options };
    this.id = `session_${this.roomId}_${this.localPeerId}`;

    this.worldClock =
      options.worldClock instanceof WorldClock
        ? options.worldClock
        : new WorldClock({
            initialHourOfDay: Number(options.worldClockHour ?? 10.5)
          });

    this.transport =
      options.transport ||
      new InMemoryLoopbackTransportAdapter({
        roomId: this.roomId,
        localPeerId: this.localPeerId
      });

    this.hostPeerId = this.isHost ? this.localPeerId : String(options.hostPeerId || '');
    this.localOutSeq = 0;
    this.logicalTick = 0;
    this.stateRevision = 0;
    this.joinedRoom = false;

    // Authoritative / Replicated Deterministic World State (Zero Global Singletons!)
    this.worldState = {
      roomId: this.roomId,
      worldSeed: String(options.worldSeed || 'SEED-CINDER-CROWN-V19'),
      worldClockHour: roundDeterministic(options.worldClockHour ?? 10.5, 4),
      weatherStateId: String(options.weatherStateId || 'CLEAR_AZURE'),
      stateRevision: 0,
      peers: {},
      cottages: {},
      ships: {},
      bardEnsembles: {},
      diningTables: {},
      tacticalEncounters: {},
      merchantStocks: {},
      auctionLots: {}
    };

    this.ensembleJitterBuffer = new BardicEnsembleJitterBuffer({
      ensembleId: `${this.roomId}_ensemble`,
      tempoBpm: options.tempoBpm ?? 120,
      jitterHoldWindowMs: options.ensembleJitterHoldMs ?? 80
    });
    this._disconnectedPeerVault = new Map();
    this._lastSeqByPeer = new Map();
    this._processedTxKeys = new Set();
    this._commitListeners = new Set();
    this._rejectListeners = new Set();
    this._poseReplicators = new Set();
    this._unsubscribeTransportFrame = null;

    // Strictly zero pre-populated peers prior to startSession() / joinRoom() handshake!

    this._bindTransport();
  }

  _bindTransport() {
    this._unsubscribeTransportFrame = this.transport.onFrame((frame, meta) => {
      this._handleIncomingWireFrame(frame, meta);
    });
  }

  attachAvatarReplicator3D(replicator) {
    if (replicator && typeof replicator.ingestAuthoritativePose === 'function') {
      this._poseReplicators.add(replicator);
    }
    return () => this._poseReplicators.delete(replicator);
  }

  onCommit(listener) {
    if (typeof listener === 'function') this._commitListeners.add(listener);
    return () => this._commitListeners.delete(listener);
  }

  onReject(listener) {
    if (typeof listener === 'function') this._rejectListeners.add(listener);
    return () => this._rejectListeners.delete(listener);
  }

  getPeers() {
    if (!this.joinedRoom || this.state !== 'CONNECTED') {
      return Object.freeze([]);
    }
    return Object.freeze(
      Object.values(this.worldState.peers).map((p) =>
        Object.freeze({
          peerId: p.peerId,
          displayName: p.displayNameZh || p.peerId,
          actorId: p.peerId,
          role: p.role === 'host' ? 'host' : 'client',
          appearanceHash: computeDeterministicFnv1a32(p.appearance || {}),
          equipmentRevision: this.stateRevision,
          connected: true,
          latencyMs: this.transport?.metrics?.lastRttMs || null
        })
      )
    );
  }

  _ensureHostSelfRegistered(opts = {}) {
    if (!this.isHost) return null;
    const mergedOpts = { ...this._initialOptions, ...opts };
    const initialGold = Math.max(0, Math.round(safeFinite(mergedOpts.initialGold, 500)));
    const hostPeer = this._registerOrUpdatePeerInWorld(this.localPeerId, {
      displayNameZh: mergedOpts.displayNameZh || this.displayNameZh,
      role: 'host',
      slotIndex: 0,
      walletGold: initialGold
    });
    if (hostPeer && mergedOpts.initialAppearance) {
      const compactInit = encodePeerAppearanceAndFashionSyncV19(mergedOpts.initialAppearance, {
        mode: 'full'
      });
      hostPeer.appearance = decodePeerAppearanceAndFashionSyncV19(
        compactInit,
        hostPeer.appearance
      );
      hostPeer.appearance.peerId = this.localPeerId;
    }
    return hostPeer;
  }

  async startSession(joinOptions = {}) {
    if (joinOptions.role === 'host' || joinOptions.isHost === true) {
      this._configuredRole = 'host';
      this.isHost = true;
    } else if (joinOptions.role === 'client' || joinOptions.isHost === false) {
      this._configuredRole = 'client';
      this.isHost = false;
    } else if (this._configuredRole === 'offline') {
      this._configuredRole = 'client';
      this.isHost = false;
    }
    this.role = this.isHost ? 'host' : 'client';
    this.state = 'CONNECTING';
    this.phase = 'connecting';

    if (!this._unsubscribeTransportFrame) {
      this._bindTransport();
    }

    const connectRes = await this.transport.connect({ roomId: this.roomId });
    if (connectRes && connectRes.ok === false) {
      this.state = 'FAILED';
      this.phase = 'error';
      this.transport._setTransportState?.('FAILED', 'error');
      return connectRes;
    }

    if (this.isHost) {
      this.hostPeerId = this.localPeerId;
      this._ensureHostSelfRegistered(joinOptions);
      this.joinedRoom = true;
      this.state = 'CONNECTED';
      this.phase = 'connected';
      this.transport._setTransportState?.('CONNECTED', 'connected');
    } else {
      this.state = 'HANDSHAKING';
      this.phase = 'handshaking';
      this.transport._setTransportState?.('HANDSHAKING', 'handshaking');
      const requestedGold = Math.max(0, Math.round(safeFinite(joinOptions.initialGold, 500)));
      const compactAppearance = joinOptions.initialAppearance
        ? encodePeerAppearanceAndFashionSyncV19(joinOptions.initialAppearance, { mode: 'full' })
        : null;
      const joinMsg = {
        kind: NETCODE_MESSAGE_KINDS.HELLO_JOIN_ROOM,
        protocol: NETCODE_PROTOCOL_VERSION,
        roomId: this.roomId,
        fromPeerId: this.localPeerId,
        displayNameZh: joinOptions.displayNameZh || this.displayNameZh,
        initialGold: requestedGold,
        compactAppearance,
        timestampMs: Date.now()
      };
      if (this.hostPeerId) {
        this.transport.sendToPeer(this.hostPeerId, joinMsg, NETCODE_CHANNELS.RELIABLE_ORDERED);
      } else {
        this.transport.broadcast(joinMsg, NETCODE_CHANNELS.RELIABLE_ORDERED);
      }
    }
    return {
      ok: true,
      roomId: this.roomId,
      localPeerId: this.localPeerId,
      role: this.role,
      state: this.state,
      joinedRoom: this.joinedRoom
    };
  }

  async joinRoom(roomId, joinOptions = {}) {
    if (roomId) this.roomId = String(roomId).trim();
    await this.startSession(joinOptions);
  }

  async leaveRoom() {
    await this.stopSession();
  }

  async stopSession() {
    if (this._unsubscribeTransportFrame) {
      this._unsubscribeTransportFrame();
      this._unsubscribeTransportFrame = null;
    }
    await this.transport.disconnect();
    this.transport._setTransportState?.('DISCONNECTED', 'disconnected');
    this.joinedRoom = false;
    this.state = 'DISCONNECTED';
    this.phase = 'disconnected';
    this.worldState.peers = {};
    return { ok: true };
  }

  async dispose() {
    await this.stopSession();
    this._commitListeners.clear();
    this._rejectListeners.clear();
    this._poseReplicators.clear();
    this.worldClock?.dispose?.();
  }

  _registerOrUpdatePeerInWorld(peerId, opts = {}) {
    const existing = this.worldState.peers[peerId];
    if (existing) {
      if (opts.displayNameZh) existing.displayNameZh = String(opts.displayNameZh);
      if (typeof opts.walletGold === 'number') {
        existing.walletGold = Math.max(0, Math.round(safeFinite(opts.walletGold, existing.walletGold)));
      }
      return existing;
    }
    const currentCount = Object.keys(this.worldState.peers).length;
    if (currentCount >= MAX_COOP_PARTY_PEERS) return null;
    const slotIndex =
      typeof opts.slotIndex === 'number' ? opts.slotIndex : currentCount;
    const displayNameZh = String(opts.displayNameZh || peerId);
    const peerRecord = {
      peerId,
      displayNameZh,
      role: opts.role === 'host' ? 'host' : 'client',
      slotIndex,
      walletGold: Math.max(0, Math.round(safeFinite(opts.walletGold, 500))),
      escrowedAuctionGold: 0,
      transform: createDefaultPeerTransform(slotIndex),
      appearance: createDefaultPeerAppearance(peerId, displayNameZh),
      inventory: {}
    };
    this.worldState.peers[peerId] = peerRecord;
    return peerRecord;
  }

  /* ------------------------------------------------------------------------
   * Host 初始化权威实体辅助 API（帆船、租赁小屋、商贩库存、皇家拍卖行拍品）
   * ------------------------------------------------------------------------ */

  registerRentalCottage(houseId, spec = {}) {
    if (!this.isHost) return null;
    const hid = String(houseId || 'cottage_riverside_01').trim();
    const cottage = {
      houseId: hid,
      titleZh: String(spec.titleZh || '临河木梁合租小屋'),
      gridWidth: Math.max(4, Math.floor(safeFinite(spec.gridWidth, 12))),
      gridDepth: Math.max(4, Math.floor(safeFinite(spec.gridDepth, 12))),
      placementsById: {},
      occupiedCells: {},
      shopShelves: {}
    };
    this.worldState.cottages[hid] = cottage;
    this._bumpRevisionAndBroadcastSnapshot();
    return cottage;
  }

  registerMaritimeVessel(shipId, spec = {}) {
    if (!this.isHost) return null;
    const sid = String(shipId || 'ship_caravel_dawnstar').trim();
    const ship = {
      shipId: sid,
      shipClass: String(spec.shipClass || 'caravel'),
      nameZh: String(spec.nameZh || '晨星号卡拉维尔双桅帆船'),
      x: roundDeterministic(spec.x ?? 0, 4),
      y: roundDeterministic(spec.y ?? 0, 4),
      z: roundDeterministic(spec.z ?? 0, 4),
      headingRad: roundDeterministic(spec.headingRad ?? 0, 4),
      speedMps: 0,
      maxHullSpeedMps: clampNum(spec.maxHullSpeedMps ?? 11.5, 2, 28),
      rudderAngleRad: 0,
      sailTrimRatio: 0,
      windDirectionRad: roundDeterministic(spec.windDirectionRad ?? 0, 4),
      windSpeedMps: clampNum(spec.windSpeedMps ?? 9.0, 0, 25),
      jibTrimRatio: 0,
      mainsailAngleRad: 0,
      jibAngleRad: 0,
      visionRadiusM: 180,
      shantyMoraleActive: false,
      shantySongId: '',
      crewSynergyMultiplier: 1.0,
      stations: {
        helm: { occupantPeerId: '', rudderAngleRad: 0 },
        mainsail: { occupantPeerId: '', sailTrimRatio: 0, sailAngleRad: 0 },
        fore_jib_sail: { occupantPeerId: '', jibTrimRatio: 0, jibAngleRad: 0 },
        deck_shanty_bard: {
          occupantPeerId: '',
          shantyActive: false,
          instrumentId: '',
          shantySongId: ''
        },
        port_ballista: { occupantPeerId: '', yawRad: 0, loaded: true, shotsFired: 0 },
        starboard_ballista: { occupantPeerId: '', yawRad: 0, loaded: true, shotsFired: 0 },
        bow_fishing: { occupantPeerId: '', lineCast: false },
        crow_nest: { occupantPeerId: '', lookoutActive: false, visionBonusM: 160 }
      }
    };
    this.worldState.ships[sid] = ship;
    this._bumpRevisionAndBroadcastSnapshot();
    return ship;
  }

  registerMerchantInventory(merchantId, stockItems = []) {
    if (!this.isHost) return null;
    const mid = String(merchantId || 'merchant_royal_quartermaster').trim();
    const itemsMap = {};
    for (const item of stockItems) {
      const iid = String(item.itemId || item.id).trim();
      if (!iid) continue;
      itemsMap[iid] = {
        itemId: iid,
        nameZh: String(item.nameZh || iid),
        unitPriceGold: Math.max(1, Math.round(safeFinite(item.unitPriceGold, 25))),
        quantity: Math.max(0, Math.floor(safeFinite(item.quantity, 1)))
      };
    }
    this.worldState.merchantStocks[mid] = {
      merchantId: mid,
      items: itemsMap
    };
    this._bumpRevisionAndBroadcastSnapshot();
    return this.worldState.merchantStocks[mid];
  }

  registerAuctionLot(lotId, spec = {}) {
    if (!this.isHost) return null;
    const lid = String(lotId || 'lot_royal_griffon_barding').trim();
    const lot = {
      lotId: lid,
      itemId: String(spec.itemId || 'relic_starsteel_barding'),
      itemNameZh: String(spec.itemNameZh || '星钢皇家狮鹫重铠'),
      startingBidGold: Math.max(1, Math.round(safeFinite(spec.startingBidGold, 100))),
      minIncrementGold: Math.max(1, Math.round(safeFinite(spec.minIncrementGold, 20))),
      currentHighBidGold: Math.max(0, Math.round(safeFinite(spec.currentHighBidGold, 0))),
      highBidderPeerId: '',
      bidCount: 0,
      closed: false,
      bidHistory: []
    };
    this.worldState.auctionLots[lid] = lot;
    this._bumpRevisionAndBroadcastSnapshot();
    return lot;
  }

  _bumpRevisionAndBroadcastSnapshot() {
    if (!this.isHost) return;
    this.stateRevision += 1;
    this.worldState.stateRevision = this.stateRevision;
    this.transport.broadcast(
      {
        kind: NETCODE_MESSAGE_KINDS.WORLD_SNAPSHOT_SYNC,
        roomId: this.roomId,
        hostPeerId: this.localPeerId,
        tick: this.logicalTick,
        stateRevision: this.stateRevision,
        worldState: sanitizeDeterministicValue(this.worldState),
        stateHash: this.computeWorldStateHash()
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );
  }

  /* ------------------------------------------------------------------------
   * 客户端/房主统一发送确定性指令入口 (submitCommand)
   * ------------------------------------------------------------------------ */

  submitCommand(typeOrSpec, payloadArg = {}, optionsArg = {}) {
    let resolvedType = typeOrSpec;
    let resolvedPayload = payloadArg;
    let resolvedOptions = optionsArg || {};
    if (typeOrSpec && typeof typeOrSpec === 'object' && !Array.isArray(typeOrSpec)) {
      resolvedType = String(typeOrSpec.type || typeOrSpec.commandType || '').trim();
      resolvedPayload = typeOrSpec.payload !== undefined ? typeOrSpec.payload : {};
      resolvedOptions = {
        ...typeOrSpec,
        ...resolvedOptions
      };
    }
    if (resolvedType === 'TRANSFORM_POSE') {
      resolvedType = NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE;
    } else if (resolvedType === 'APPEARANCE_FASHION') {
      resolvedType = NETCODE_COMMAND_TYPES.PLAYER_APPEARANCE_FASHION_SYNC;
    } else if (resolvedType === 'BARD_ENSEMBLE_NOTE') {
      resolvedType = NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT;
    }

    if (!this.joinedRoom && this.state !== 'CONNECTED') {
      return {
        ok: false,
        code: 'SESSION_DISCONNECTED',
        reasonCode: 'SESSION_DISCONNECTED',
        committedRevision: this.stateRevision,
        events: []
      };
    }

    this.localOutSeq += 1;
    const channel =
      resolvedOptions.channel ||
      (resolvedType === NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE
        ? NETCODE_CHANNELS.UNRELIABLE_FAST
        : NETCODE_CHANNELS.RELIABLE_ORDERED);

    const envelope = new DeterministicCommandEnvelope({
      roomId: this.roomId,
      peerId: this.localPeerId,
      seq: this.localOutSeq,
      tick: this.logicalTick,
      type: resolvedType,
      channel,
      timestampMs: safeFinite(resolvedOptions.timestampMs, Date.now()),
      payload: resolvedPayload
    });

    if (this.isHost) {
      this._ensureHostSelfRegistered();
      return this._processAuthoritativeEnvelopeOnHost(envelope);
    }

    const wireObj = envelope.toWireObject();
    if (this.hostPeerId) {
      this.transport.sendToPeer(this.hostPeerId, wireObj, envelope.channel);
    } else {
      this.transport.broadcast(wireObj, envelope.channel);
    }
    return {
      ok: true,
      dispatchedToHost: true,
      seq: envelope.seq,
      digest: envelope.digest
    };
  }

  /* ------------------------------------------------------------------------
   * 网络帧分发与房主权威仲裁逻辑
   * ------------------------------------------------------------------------ */

  _handleIncomingWireFrame(frame, _meta = {}) {
    if (!frame || typeof frame !== 'object') return;
    if (frame.roomId && frame.roomId !== this.roomId) return;

    if (this.isHost) {
      if (frame.kind === NETCODE_MESSAGE_KINDS.HELLO_JOIN_ROOM) {
        this._handleJoinRequestOnHost(frame);
        return;
      }
      if (frame.kind === NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_REQUEST && frame.fromPeerId) {
        this._handleReconnectResyncRequestOnHost(frame);
        return;
      }
      if (frame.kind === NETCODE_MESSAGE_KINDS.PEER_LEAVE_NOTICE && frame.fromPeerId) {
        this._handlePeerDisconnectOnHost(frame.fromPeerId, {
          preserveInVault: frame.preserveForReconnect !== false
        });
        return;
      }
      if (frame.kind === NETCODE_MESSAGE_KINDS.COMMAND_ENVELOPE) {
        const env = DeterministicCommandEnvelope.fromWire(frame);
        if (env) {
          this._processAuthoritativeEnvelopeOnHost(env);
        }
      }
      return;
    }

    // Client-side handlers
    if (frame.kind === NETCODE_MESSAGE_KINDS.WELCOME_ROOM_ACK) {
      if (frame.targetPeerId && frame.targetPeerId !== this.localPeerId) return;
      this.hostPeerId = String(frame.hostPeerId || frame.fromPeerId || '');
      this.joinedRoom = true;
      this.state = 'CONNECTED';
      this.phase = 'connected';
      this.transport._setTransportState?.('CONNECTED', 'connected');
      this.logicalTick = Math.max(this.logicalTick, Math.floor(safeFinite(frame.tick, 0)));
      if (frame.worldState) {
        this._applyAuthoritativeWorldSnapshotOnClient(frame.worldState, frame.stateRevision);
      }
      return;
    }

    if (
      frame.kind === NETCODE_MESSAGE_KINDS.WORLD_SNAPSHOT_SYNC ||
      frame.kind === NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_BUNDLE
    ) {
      if (
        frame.kind === NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_BUNDLE &&
        frame.targetPeerId &&
        frame.targetPeerId !== this.localPeerId
      ) {
        return;
      }
      this.hostPeerId = String(frame.hostPeerId || this.hostPeerId || '');
      this.joinedRoom = true;
      this.state = 'CONNECTED';
      this.phase = 'connected';
      this.transport._setTransportState?.('CONNECTED', 'connected');
      this.logicalTick = Math.max(this.logicalTick, Math.floor(safeFinite(frame.tick, 0)));
      if (typeof frame.resumeClientNextSeq === 'number') {
        this.localOutSeq = Math.max(this.localOutSeq, Math.floor(frame.resumeClientNextSeq));
      }
      if (frame.worldState) {
        this._applyAuthoritativeWorldSnapshotOnClient(frame.worldState, frame.stateRevision, {
          forceOverwrite: frame.kind === NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_BUNDLE
        });
      }
      return;
    }

    if (frame.kind === NETCODE_MESSAGE_KINDS.AUTHORITATIVE_COMMIT) {
      this.logicalTick = Math.max(this.logicalTick, Math.floor(safeFinite(frame.tick, 0)));
      if (frame.worldState) {
        this._applyAuthoritativeWorldSnapshotOnClient(frame.worldState, frame.stateRevision);
      } else if (frame.fastPoseUpdate) {
        this._applyFastPoseDeltaOnClient(frame.fastPoseUpdate);
      }
      if (
        frame.commitReceipt?.type === NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT &&
        frame.commitReceipt?.detail?.roomBeatTickMs !== undefined
      ) {
        this.ensembleJitterBuffer.ingestNotePacket(
          {
            ...frame.commitReceipt.detail,
            peerId: frame.commitReceipt.peerId
          },
          frame.commitReceipt.detail.roomBeatTickMs
        );
      }
      for (const fn of this._commitListeners) {
        fn(frame.commitReceipt);
      }
      return;
    }

    if (frame.kind === NETCODE_MESSAGE_KINDS.AUTHORITATIVE_REJECT) {
      for (const fn of this._rejectListeners) {
        fn(frame.rejection);
      }
    }
  }

  _handleJoinRequestOnHost(joinFrame) {
    const remotePeerId = String(joinFrame.fromPeerId || '').trim();
    if (!remotePeerId) return;

    const archived = this._disconnectedPeerVault.get(remotePeerId) || null;
    const peerRecord = this._registerOrUpdatePeerInWorld(remotePeerId, {
      displayNameZh: joinFrame.displayNameZh || archived?.displayNameZh || remotePeerId,
      role: 'client',
      slotIndex: archived?.slotIndex,
      walletGold:
        archived && typeof archived.walletGold === 'number'
          ? archived.walletGold
          : safeFinite(joinFrame.initialGold, 500)
    });
    if (peerRecord && archived) {
      peerRecord.appearance = sanitizeDeterministicValue(archived.appearance);
      peerRecord.inventory = sanitizeDeterministicValue(archived.inventory || {});
      peerRecord.escrowedAuctionGold = safeFinite(archived.escrowedAuctionGold, 0);
      this._disconnectedPeerVault.delete(remotePeerId);
    }
    if (peerRecord && joinFrame.compactAppearance) {
      peerRecord.appearance = decodePeerAppearanceAndFashionSyncV19(
        joinFrame.compactAppearance,
        peerRecord.appearance
      );
      peerRecord.appearance.peerId = remotePeerId;
    }

    if (!peerRecord) {
      this.transport.sendToPeer(
        remotePeerId,
        {
          kind: NETCODE_MESSAGE_KINDS.AUTHORITATIVE_REJECT,
          roomId: this.roomId,
          rejection: {
            peerId: remotePeerId,
            reasonCode: 'ROOM_FULL_MAX_4_PEERS',
            maxPeers: MAX_COOP_PARTY_PEERS
          }
        },
        NETCODE_CHANNELS.RELIABLE_ORDERED
      );
      return;
    }

    this.stateRevision += 1;
    this.worldState.stateRevision = this.stateRevision;
    this._syncAllRemotePeersToLocalReplicators();
    const cleanSnapshot = sanitizeDeterministicValue(this.worldState);

    this.transport.sendToPeer(
      remotePeerId,
      {
        kind: NETCODE_MESSAGE_KINDS.WELCOME_ROOM_ACK,
        protocol: NETCODE_PROTOCOL_VERSION,
        roomId: this.roomId,
        hostPeerId: this.localPeerId,
        targetPeerId: remotePeerId,
        assignedSlotIndex: peerRecord.slotIndex,
        tick: this.logicalTick,
        stateRevision: this.stateRevision,
        worldState: cleanSnapshot,
        stateHash: this.computeWorldStateHash()
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );

    this.transport.broadcast(
      {
        kind: NETCODE_MESSAGE_KINDS.WORLD_SNAPSHOT_SYNC,
        roomId: this.roomId,
        hostPeerId: this.localPeerId,
        tick: this.logicalTick,
        stateRevision: this.stateRevision,
        worldState: cleanSnapshot,
        stateHash: this.computeWorldStateHash()
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );
  }

  _handlePeerDisconnectOnHost(remotePeerId, options = {}) {
    const existing = this.worldState.peers[remotePeerId];
    if (!existing) return;
    if (options.preserveInVault !== false) {
      this._disconnectedPeerVault.set(remotePeerId, {
        ...sanitizeDeterministicValue(existing),
        lastSeq: this._lastSeqByPeer.get(remotePeerId) || 0
      });
    }
    if (options.keepSlotForReconnect === true) {
      this._bumpRevisionAndBroadcastSnapshot();
      return;
    }
    for (const ship of Object.values(this.worldState.ships)) {
      for (const st of Object.values(ship.stations || {})) {
        if (st.occupantPeerId === remotePeerId) {
          st.occupantPeerId = '';
        }
      }
      this._recomputeVesselCrewSynergy(ship);
    }
    delete this.worldState.peers[remotePeerId];
    this._lastSeqByPeer.delete(remotePeerId);
    this._bumpRevisionAndBroadcastSnapshot();
  }

  _handleReconnectResyncRequestOnHost(reqFrame = {}) {
    if (!this.isHost) return null;
    const remotePeerId = String(reqFrame.fromPeerId || '').trim();
    if (!remotePeerId) return null;

    if (!this.worldState.peers[remotePeerId]) {
      const archived = this._disconnectedPeerVault.get(remotePeerId);
      const restored = this._registerOrUpdatePeerInWorld(remotePeerId, {
        displayNameZh: archived?.displayNameZh || reqFrame.displayNameZh || remotePeerId,
        role: 'client',
        slotIndex: archived?.slotIndex,
        walletGold: archived?.walletGold ?? 500
      });
      if (restored && archived) {
        restored.appearance = sanitizeDeterministicValue(archived.appearance);
        restored.inventory = sanitizeDeterministicValue(archived.inventory || {});
        restored.transform = sanitizeDeterministicValue(archived.transform || restored.transform);
        restored.escrowedAuctionGold = safeFinite(archived.escrowedAuctionGold, 0);
        this._disconnectedPeerVault.delete(remotePeerId);
      }
    }

    const clientKnownSeq = Math.max(0, Math.floor(safeFinite(reqFrame.lastLocalOutSeq, 0)));
    const hostSeenSeq = this._lastSeqByPeer.get(remotePeerId) || 0;
    const syncedSeq = Math.max(clientKnownSeq, hostSeenSeq);
    this._lastSeqByPeer.set(remotePeerId, syncedSeq);

    this.stateRevision += 1;
    this.worldState.stateRevision = this.stateRevision;
    const cleanWorld = sanitizeDeterministicValue(this.worldState);
    const stateHash = this.computeWorldStateHash();

    const bundleFrame = {
      kind: NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_BUNDLE,
      protocol: NETCODE_PROTOCOL_VERSION,
      roomId: this.roomId,
      hostPeerId: this.localPeerId,
      targetPeerId: remotePeerId,
      tick: this.logicalTick,
      stateRevision: this.stateRevision,
      resumeClientNextSeq: syncedSeq,
      worldState: cleanWorld,
      stateHash
    };

    this.transport.sendToPeer(remotePeerId, bundleFrame, NETCODE_CHANNELS.RELIABLE_ORDERED);
    this.transport.broadcast(
      {
        kind: NETCODE_MESSAGE_KINDS.WORLD_SNAPSHOT_SYNC,
        roomId: this.roomId,
        hostPeerId: this.localPeerId,
        tick: this.logicalTick,
        stateRevision: this.stateRevision,
        worldState: cleanWorld,
        stateHash
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );
    return bundleFrame;
  }

  _processAuthoritativeEnvelopeOnHost(envelope) {
    if (!envelope.verifyIntegrity()) {
      return this._rejectCommandOnHost(envelope, 'ENVELOPE_DIGEST_TAMPERED');
    }
    const peer = this.worldState.peers[envelope.peerId];
    if (!peer) {
      return this._rejectCommandOnHost(envelope, 'PEER_NOT_JOINED_IN_ROOM');
    }

    const prevSeq = this._lastSeqByPeer.get(envelope.peerId) || 0;
    if (envelope.channel === NETCODE_CHANNELS.RELIABLE_ORDERED) {
      if (envelope.seq <= prevSeq) {
        return this._rejectCommandOnHost(envelope, 'DUPLICATE_OR_STALE_SEQ');
      }
      this._lastSeqByPeer.set(envelope.peerId, envelope.seq);
    } else if (envelope.seq < prevSeq) {
      // Unreliable fast channel silently drops out-of-order older pose packets
      return { ok: false, droppedStaleUnreliable: true, seq: envelope.seq };
    } else {
      this._lastSeqByPeer.set(envelope.peerId, envelope.seq);
    }

    let result = null;
    switch (envelope.type) {
      case NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE:
        result = this._applyTransformPoseOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.PLAYER_APPEARANCE_FASHION_SYNC:
      case NETCODE_COMMAND_TYPES.PEER_APPEARANCE_AND_FASHION_SYNC_V19:
        result = this._applyAppearanceFashionOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.WORLD_FURNITURE_PLACE_OR_STOCK:
        result = this._applyFurnitureOrShelfOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.MARITIME_CREW_STATION_CONTROL:
      case NETCODE_COMMAND_TYPES.MULTI_CREW_VESSEL_HELM_SAIL_SYNC:
        result = this._applyMaritimeStationOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT:
        result = this._applyBardEnsembleNoteOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.SHARED_TABLETOP_DINING_SYNC:
        result = this._applySharedTabletopDiningOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.TACTICAL_COMBAT_TURN_INTENT:
        result = this._applyTacticalCombatIntentOnHost(peer, envelope);
        break;
      case NETCODE_COMMAND_TYPES.MERCHANT_OR_AUCTION_BID_TX:
        result = this._applyMerchantOrAuctionTxOnHost(peer, envelope);
        break;
      default:
        return this._rejectCommandOnHost(envelope, 'UNKNOWN_COMMAND_TYPE');
    }

    if (!result || !result.ok) {
      return this._rejectCommandOnHost(
        envelope,
        result?.reasonCode || 'COMMAND_ARBITRATION_REJECTED',
        result?.detail || {}
      );
    }

    // Fast unreliable pose packets broadcast compact delta without bumping reliable world snapshot revision
    if (envelope.type === NETCODE_COMMAND_TYPES.PLAYER_TRANSFORM_POSE) {
      const fastPoseUpdate = {
        peerId: peer.peerId,
        seq: envelope.seq,
        tick: this.logicalTick,
        timestampMs: envelope.timestampMs,
        transform: sanitizeDeterministicValue(peer.transform)
      };
      this._feedLocalReplicators(fastPoseUpdate);
      this.transport.broadcast(
        {
          kind: NETCODE_MESSAGE_KINDS.AUTHORITATIVE_COMMIT,
          roomId: this.roomId,
          tick: this.logicalTick,
          fastPoseUpdate,
          commitReceipt: {
            commandId: envelope.id,
            peerId: peer.peerId,
            seq: envelope.seq,
            type: envelope.type,
            detail: result.detail || {}
          }
        },
        NETCODE_CHANNELS.UNRELIABLE_FAST
      );
      return { ok: true, committed: true, seq: envelope.seq, detail: result.detail || {} };
    }

    // Reliable state mutation: bump authoritative stateRevision and broadcast deterministic state
    this.stateRevision += 1;
    this.worldState.stateRevision = this.stateRevision;
    this._syncAllRemotePeersToLocalReplicators();
    const commitReceipt = {
      commandId: envelope.id,
      peerId: peer.peerId,
      seq: envelope.seq,
      tick: this.logicalTick,
      stateRevision: this.stateRevision,
      type: envelope.type,
      detail: sanitizeDeterministicValue(result.detail || {}),
      stateHash: this.computeWorldStateHash()
    };

    for (const fn of this._commitListeners) {
      fn(commitReceipt);
    }

    this.transport.broadcast(
      {
        kind: NETCODE_MESSAGE_KINDS.AUTHORITATIVE_COMMIT,
        roomId: this.roomId,
        tick: this.logicalTick,
        stateRevision: this.stateRevision,
        worldState: sanitizeDeterministicValue(this.worldState),
        commitReceipt
      },
      NETCODE_CHANNELS.RELIABLE_ORDERED
    );

    return { ok: true, committed: true, receipt: commitReceipt };
  }

  _rejectCommandOnHost(envelope, reasonCode, detail = {}) {
    const rejection = {
      commandId: envelope.id,
      peerId: envelope.peerId,
      seq: envelope.seq,
      tick: this.logicalTick,
      type: envelope.type,
      reasonCode,
      detail: sanitizeDeterministicValue(detail)
    };
    for (const fn of this._rejectListeners) {
      fn(rejection);
    }
    if (envelope.peerId !== this.localPeerId) {
      this.transport.sendToPeer(
        envelope.peerId,
        {
          kind: NETCODE_MESSAGE_KINDS.AUTHORITATIVE_REJECT,
          roomId: this.roomId,
          rejection
        },
        NETCODE_CHANNELS.RELIABLE_ORDERED
      );
    }
    return { ok: false, committed: false, rejection };
  }

  /* ------------------------------------------------------------------------
   * 七大权威业务仲裁器实现
   * ------------------------------------------------------------------------ */

  _applyTransformPoseOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const actionId = VALID_AVATAR_ACTION_SET.has(p.actionId) ? p.actionId : 'idle_breathe';
    const shipParentId = p.shipParentId && this.worldState.ships[p.shipParentId] ? String(p.shipParentId) : '';
    const localDeckOffset = {
      x: clampNum(p.localDeckOffset?.x ?? 0, -40, 40),
      y: clampNum(p.localDeckOffset?.y ?? 0, -15, 25),
      z: clampNum(p.localDeckOffset?.z ?? 0, -40, 40)
    };

    let worldX = clampNum(p.x, -25000, 25000);
    let worldY = clampNum(p.y, -1500, 2500);
    let worldZ = clampNum(p.z, -25000, 25000);

    if (shipParentId) {
      const ship = this.worldState.ships[shipParentId];
      const cosH = Math.cos(ship.headingRad);
      const sinH = Math.sin(ship.headingRad);
      worldX = roundDeterministic(ship.x + localDeckOffset.x * cosH - localDeckOffset.z * sinH, 4);
      worldY = roundDeterministic(ship.y + localDeckOffset.y, 4);
      worldZ = roundDeterministic(ship.z + localDeckOffset.x * sinH + localDeckOffset.z * cosH, 4);
    }

    peer.transform = {
      x: roundDeterministic(worldX, 4),
      y: roundDeterministic(worldY, 4),
      z: roundDeterministic(worldZ, 4),
      vx: roundDeterministic(clampNum(p.vx, -60, 60), 4),
      vy: roundDeterministic(clampNum(p.vy, -60, 60), 4),
      vz: roundDeterministic(clampNum(p.vz, -60, 60), 4),
      yawRad: roundDeterministic(clampNum(p.yawRad, -Math.PI * 4, Math.PI * 4), 4),
      pitchRad: roundDeterministic(clampNum(p.pitchRad, -1.55, 1.55), 4),
      actionId,
      heldToolId: String(p.heldToolId || '').slice(0, 64),
      shipParentId,
      localDeckOffset: {
        x: roundDeterministic(localDeckOffset.x, 4),
        y: roundDeterministic(localDeckOffset.y, 4),
        z: roundDeterministic(localDeckOffset.z, 4)
      }
    };

    return { ok: true, detail: { actionId, shipParentId } };
  }

  _applyAppearanceFashionOnHost(peer, envelope) {
    const p = envelope.payload || {};
    if (p.v === 19 || envelope.type === NETCODE_COMMAND_TYPES.PEER_APPEARANCE_AND_FASHION_SYNC_V19) {
      const packetBytes = measureEncodedAppearancePacketBytes(p);
      if (packetBytes >= 380) {
        return {
          ok: false,
          reasonCode: 'APPEARANCE_PACKET_EXCEEDS_380B_BUDGET',
          detail: { packetBytes, maxBytes: 380 }
        };
      }
      peer.appearance = decodePeerAppearanceAndFashionSyncV19(p, peer.appearance);
      peer.appearance.peerId = peer.peerId;
      if (peer.appearance.displayNameZh) {
        peer.displayNameZh = peer.appearance.displayNameZh;
      }
      return {
        ok: true,
        detail: {
          peerId: peer.peerId,
          syncMode: p.m === 'd' ? 'delta' : 'full',
          packetBytes,
          raceId: peer.appearance.faceMorphSpec?.raceId || 'human',
          backSlungInstrumentId: peer.appearance.backSlungInstrumentId || ''
        }
      };
    }

    if (p.displayNameZh) {
      peer.displayNameZh = String(p.displayNameZh).slice(0, 24);
      peer.appearance.displayNameZh = peer.displayNameZh;
    }
    if ((p.faceSculpt || p.faceMorphSpec) && typeof (p.faceSculpt || p.faceMorphSpec) === 'object') {
      const fs = p.faceMorphSpec || p.faceSculpt;
      const mergedFace = {
        raceId: String(fs.raceId || peer.appearance.faceMorphSpec?.raceId || 'human').slice(0, 32),
        faceShapeId: String(
          fs.faceShapeId || peer.appearance.faceMorphSpec?.faceShapeId || 'oval_balanced'
        ).slice(0, 32),
        hairStyleId: String(fs.hairStyleId || peer.appearance.faceSculpt.hairStyleId).slice(0, 48),
        physiqueBuild: String(
          fs.physiqueBuild || peer.appearance.faceMorphSpec?.physiqueBuild || 'balanced'
        ).slice(0, 24),
        heightScale: roundDeterministic(clampNum(fs.heightScale ?? 1.0, 0.82, 1.18), 4),
        jawWidth: roundDeterministic(clampNum(fs.jawWidth ?? 0.5, 0, 1), 4),
        browHeight: roundDeterministic(clampNum(fs.browHeight ?? 0.5, 0, 1), 4),
        noseBridge: roundDeterministic(clampNum(fs.noseBridge ?? 0.5, 0, 1), 4),
        eyeSpacing: roundDeterministic(clampNum(fs.eyeSpacing ?? 0.5, 0, 1), 4),
        skinToneHex: sanitizeHexColor(fs.skinToneHex, peer.appearance.faceSculpt.skinToneHex),
        hairColorHex: sanitizeHexColor(fs.hairColorHex, peer.appearance.faceSculpt.hairColorHex),
        eyeColorHex: sanitizeHexColor(
          fs.eyeColorHex,
          peer.appearance.faceSculpt.eyeColorHex || '#2e6f95'
        )
      };
      peer.appearance.faceMorphSpec = { ...mergedFace };
      peer.appearance.faceSculpt = { ...mergedFace };
    }
    if (p.backSlungInstrumentId !== undefined) {
      peer.appearance.backSlungInstrumentId = String(p.backSlungInstrumentId || '').slice(0, 48);
    }
    if (p.fashionSlots && typeof p.fashionSlots === 'object') {
      for (const slotName of CANONICAL_7_FASHION_SLOTS) {
        const incoming = p.fashionSlots[slotName];
        if (incoming && typeof incoming === 'object') {
          const prev = peer.appearance.fashionSlots[slotName] || {};
          const pDye = incoming.primaryDyeId
            ? resolveDyeEntryV19(incoming.primaryDyeId, 1)
            : null;
          const sDye = incoming.secondaryDyeId
            ? resolveDyeEntryV19(incoming.secondaryDyeId, 7)
            : null;
          peer.appearance.fashionSlots[slotName] = {
            itemId: String(incoming.itemId || prev.itemId || '').slice(0, 64),
            primaryDyeId: pDye ? pDye.id : prev.primaryDyeId || 'dye_02_walnut_umber',
            secondaryDyeId: sDye ? sDye.id : prev.secondaryDyeId || 'dye_08_saffron_amber',
            primaryDyeHex: pDye
              ? pDye.hex
              : sanitizeHexColor(incoming.primaryDyeHex, prev.primaryDyeHex || '#5c3a21'),
            secondaryDyeHex: sDye
              ? sDye.hex
              : sanitizeHexColor(incoming.secondaryDyeHex, prev.secondaryDyeHex || '#d4a454')
          };
        }
      }
    }
    return {
      ok: true,
      detail: {
        peerId: peer.peerId,
        updatedSlots: Object.keys(p.fashionSlots || {})
      }
    };
  }

  _applyFurnitureOrShelfOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const houseId = String(p.houseId || 'cottage_riverside_01').trim();
    if (!this.worldState.cottages[houseId]) {
      this.worldState.cottages[houseId] = {
        houseId,
        titleZh: '联机合租小屋',
        gridWidth: 12,
        gridDepth: 12,
        placementsById: {},
        occupiedCells: {},
        shopShelves: {}
      };
    }
    const cottage = this.worldState.cottages[houseId];
    const op = String(p.operation || 'PLACE').toUpperCase();

    if (op === 'REMOVE') {
      const placementId = String(p.placementId || '').trim();
      const existing = cottage.placementsById[placementId];
      if (!existing) {
        return { ok: false, reasonCode: 'FURNITURE_PLACEMENT_NOT_FOUND', detail: { placementId } };
      }
      for (const cellKey of existing.occupiedCellKeys) {
        delete cottage.occupiedCells[cellKey];
      }
      delete cottage.placementsById[placementId];
      delete cottage.shopShelves[placementId];
      return { ok: true, detail: { operation: 'REMOVE', houseId, placementId } };
    }

    if (op === 'STOCK_SHELF') {
      const placementId = String(p.placementId || '').trim();
      if (!cottage.placementsById[placementId]) {
        return { ok: false, reasonCode: 'SHELF_FURNITURE_NOT_PLACED', detail: { placementId } };
      }
      const slotIdx = clampNum(Math.floor(safeFinite(p.shelfSlotIdx, 0)), 0, 11);
      if (!cottage.shopShelves[placementId]) {
        cottage.shopShelves[placementId] = {};
      }
      cottage.shopShelves[placementId][`slot_${slotIdx}`] = {
        stockedByPeerId: peer.peerId,
        itemId: String(p.itemId || 'good_daily_rye_bread'),
        quantity: Math.max(1, Math.floor(safeFinite(p.quantity, 1))),
        priceGold: Math.max(1, Math.round(safeFinite(p.priceGold, 5)))
      };
      return {
        ok: true,
        detail: { operation: 'STOCK_SHELF', houseId, placementId, slotIdx }
      };
    }

    // PLACE operation with strict grid collision arbitration
    const gx = Math.floor(safeFinite(p.gridX, -1));
    const gz = Math.floor(safeFinite(p.gridZ, -1));
    const rotQ = ((Math.floor(safeFinite(p.rotationQuarter, 0)) % 4) + 4) % 4;
    const rawW = Math.max(1, Math.min(6, Math.floor(safeFinite(p.widthCells, 1))));
    const rawD = Math.max(1, Math.min(6, Math.floor(safeFinite(p.depthCells, 1))));
    const spanW = rotQ % 2 === 0 ? rawW : rawD;
    const spanD = rotQ % 2 === 0 ? rawD : rawW;

    if (gx < 0 || gz < 0 || gx + spanW > cottage.gridWidth || gz + spanD > cottage.gridDepth) {
      return {
        ok: false,
        reasonCode: 'FURNITURE_OUT_OF_COTTAGE_BOUNDS',
        detail: { houseId, gx, gz, spanW, spanD }
      };
    }

    const neededCells = [];
    for (let dx = 0; dx < spanW; dx++) {
      for (let dz = 0; dz < spanD; dz++) {
        const cellKey = `${gx + dx},${gz + dz}`;
        if (cottage.occupiedCells[cellKey]) {
          return {
            ok: false,
            reasonCode: 'FURNITURE_CELL_OCCUPIED',
            detail: {
              houseId,
              conflictCell: cellKey,
              existingPlacementId: cottage.occupiedCells[cellKey]
            }
          };
        }
        neededCells.push(cellKey);
      }
    }

    const furnitureId = String(p.furnitureId || 'furn_oak_shop_counter').trim();
    const placementId = String(p.placementId || `furn_${houseId}_${gx}_${gz}_${envelope.seq}`);
    for (const ck of neededCells) {
      cottage.occupiedCells[ck] = placementId;
    }
    cottage.placementsById[placementId] = {
      placementId,
      furnitureId,
      placedByPeerId: peer.peerId,
      gridX: gx,
      gridZ: gz,
      rotationQuarter: rotQ,
      spanW,
      spanD,
      occupiedCellKeys: neededCells
    };

    return {
      ok: true,
      detail: {
        operation: 'PLACE',
        houseId,
        placementId,
        furnitureId,
        occupiedCellKeys: neededCells
      }
    };
  }

  _applyMaritimeStationOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const shipId = String(p.shipId || 'ship_caravel_dawnstar').trim();
    if (!this.worldState.ships[shipId]) {
      this.registerMaritimeVessel(shipId, { shipClass: p.shipClass || 'caravel' });
    }
    const ship = this.worldState.ships[shipId];
    const stationId = String(p.stationId || 'helm').trim();
    if (!VALID_MARITIME_STATION_SET.has(stationId)) {
      return { ok: false, reasonCode: 'INVALID_MARITIME_STATION', detail: { stationId } };
    }
    const st = ship.stations[stationId];
    const op = String(p.operation || 'CONTROL').toUpperCase();

    if (op === 'RELEASE') {
      if (st.occupantPeerId === peer.peerId) {
        st.occupantPeerId = '';
      }
      return { ok: true, detail: { shipId, stationId, releasedBy: peer.peerId } };
    }

    if (st.occupantPeerId && st.occupantPeerId !== peer.peerId) {
      return {
        ok: false,
        reasonCode: 'MARITIME_STATION_ALREADY_MANNED',
        detail: { shipId, stationId, occupantPeerId: st.occupantPeerId }
      };
    }

    // Release any other station on the same vessel previously held by this peer
    for (const [otherStId, otherSt] of Object.entries(ship.stations)) {
      if (otherStId !== stationId && otherSt.occupantPeerId === peer.peerId) {
        otherSt.occupantPeerId = '';
      }
    }
    st.occupantPeerId = peer.peerId;
    peer.transform.shipParentId = shipId;
    const mountSpec = VESSEL_CREW_MOUNT_OFFSETS_V19[stationId] || {
      x: 0,
      y: 1.5,
      z: 0,
      defaultActionId: 'idle_breathe'
    };
    peer.transform.localDeckOffset = {
      x: roundDeterministic(p.localDeckOffset?.x ?? mountSpec.x, 4),
      y: roundDeterministic(p.localDeckOffset?.y ?? mountSpec.y, 4),
      z: roundDeterministic(p.localDeckOffset?.z ?? mountSpec.z, 4)
    };
    const cosH = Math.cos(ship.headingRad);
    const sinH = Math.sin(ship.headingRad);
    peer.transform.x = roundDeterministic(
      ship.x + peer.transform.localDeckOffset.x * cosH - peer.transform.localDeckOffset.z * sinH,
      4
    );
    peer.transform.y = roundDeterministic(ship.y + peer.transform.localDeckOffset.y, 4);
    peer.transform.z = roundDeterministic(
      ship.z + peer.transform.localDeckOffset.x * sinH + peer.transform.localDeckOffset.z * cosH,
      4
    );
    peer.transform.yawRad = ship.headingRad;

    if (stationId === 'helm') {
      if (p.rudderAngleRad !== undefined) {
        ship.rudderAngleRad = roundDeterministic(clampNum(p.rudderAngleRad, -0.78, 0.78), 4);
        st.rudderAngleRad = ship.rudderAngleRad;
      }
      peer.transform.actionId = 'steer_ship_helm';
    } else if (stationId === 'mainsail') {
      if (p.sailTrimRatio !== undefined) {
        ship.sailTrimRatio = roundDeterministic(clampNum(p.sailTrimRatio, 0, 1), 4);
        st.sailTrimRatio = ship.sailTrimRatio;
      }
      if (p.sailAngleRad !== undefined) {
        ship.mainsailAngleRad = roundDeterministic(clampNum(p.sailAngleRad, -1.2, 1.2), 4);
        st.sailAngleRad = ship.mainsailAngleRad;
      }
      peer.transform.actionId = 'haul_sail_rope';
    } else if (stationId === 'fore_jib_sail') {
      if (p.jibTrimRatio !== undefined || p.sailTrimRatio !== undefined) {
        ship.jibTrimRatio = roundDeterministic(
          clampNum(p.jibTrimRatio ?? p.sailTrimRatio, 0, 1),
          4
        );
        st.jibTrimRatio = ship.jibTrimRatio;
      }
      if (p.jibAngleRad !== undefined || p.sailAngleRad !== undefined) {
        ship.jibAngleRad = roundDeterministic(
          clampNum(p.jibAngleRad ?? p.sailAngleRad, -1.2, 1.2),
          4
        );
        st.jibAngleRad = ship.jibAngleRad;
      }
      peer.transform.actionId = 'haul_sail_rope';
    } else if (stationId === 'deck_shanty_bard') {
      st.shantyActive = Boolean(p.shantyActive ?? true);
      st.instrumentId = String(
        p.instrumentId || peer.appearance?.backSlungInstrumentId || 'emerald_bamboo_flute'
      );
      st.shantySongId = String(p.shantySongId || 'shanty_southern_whale_breeze');
      peer.transform.actionId = st.shantyActive
        ? mapInstrumentToAvatarAction(st.instrumentId)
        : 'idle_breathe';
    } else if (stationId === 'port_ballista' || stationId === 'starboard_ballista') {
      if (p.ballistaYawRad !== undefined) {
        st.yawRad = roundDeterministic(clampNum(p.ballistaYawRad, -1.2, 1.2), 4);
      }
      if (p.fireBallista === true) {
        st.shotsFired = Math.floor(safeFinite(st.shotsFired, 0)) + 1;
      }
      peer.transform.actionId = 'aim_deck_ballista';
    } else if (stationId === 'bow_fishing') {
      st.lineCast = Boolean(p.lineCast ?? true);
      peer.transform.actionId = st.lineCast ? 'cast_fishing_rod' : 'idle_breathe';
    } else if (stationId === 'crow_nest') {
      st.lookoutActive = Boolean(p.lookoutActive ?? true);
      peer.transform.actionId = st.lookoutActive ? 'crow_nest_lookout' : 'idle_breathe';
    }

    const synergy = this._recomputeVesselCrewSynergy(ship);

    return {
      ok: true,
      detail: {
        shipId,
        stationId,
        occupantPeerId: peer.peerId,
        localDeckOffset: { ...peer.transform.localDeckOffset },
        rudderAngleRad: ship.rudderAngleRad,
        sailTrimRatio: ship.sailTrimRatio,
        jibTrimRatio: ship.jibTrimRatio,
        visionRadiusM: ship.visionRadiusM,
        crewSynergyMultiplier: synergy.crewSynergyMultiplier,
        mannedCrewCount: synergy.mannedCrewCount
      }
    };
  }

  _recomputeVesselCrewSynergy(ship) {
    if (!ship || !ship.stations) {
      return { crewSynergyMultiplier: 1.0, mannedCrewCount: 0 };
    }
    const hasHelm = Boolean(ship.stations.helm?.occupantPeerId);
    const hasMainsail = Boolean(ship.stations.mainsail?.occupantPeerId);
    const hasJib = Boolean(ship.stations.fore_jib_sail?.occupantPeerId);
    const hasLookout = Boolean(
      ship.stations.crow_nest?.occupantPeerId && ship.stations.crow_nest?.lookoutActive
    );
    const hasBard = Boolean(
      ship.stations.deck_shanty_bard?.occupantPeerId && ship.stations.deck_shanty_bard?.shantyActive
    );

    const activePeers = new Set();
    for (const st of Object.values(ship.stations)) {
      if (st?.occupantPeerId) activePeers.add(st.occupantPeerId);
    }

    let mult = 1.0;
    if (hasHelm && (hasMainsail || hasJib)) mult += 0.14;
    if (hasMainsail && hasJib) mult += 0.1;
    if (hasLookout) mult += 0.06;
    if (hasBard) mult += 0.12;

    ship.visionRadiusM = hasLookout ? 340 : 180;
    ship.shantyMoraleActive = hasBard;
    ship.shantySongId = hasBard ? String(ship.stations.deck_shanty_bard.shantySongId || '') : '';
    ship.crewSynergyMultiplier = roundDeterministic(clampNum(mult, 1.0, 1.45), 4);

    return {
      crewSynergyMultiplier: ship.crewSynergyMultiplier,
      mannedCrewCount: activePeers.size
    };
  }

  _applyBardEnsembleNoteOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const ensembleId = String(p.ensembleId || 'tavern_hearth_jam').trim();
    if (!this.worldState.bardEnsembles[ensembleId]) {
      this.worldState.bardEnsembles[ensembleId] = {
        ensembleId,
        venueKind: String(p.venueKind || 'tavern_stage'),
        tempoBpm: clampNum(p.tempoBpm ?? 120, 40, 240),
        activePerformers: {},
        recentTimelineNotes: [],
        harmonyComboCount: 0,
        quartetAlignedChords: 0
      };
    }
    const ens = this.worldState.bardEnsembles[ensembleId];
    if (p.tempoBpm !== undefined) {
      ens.tempoBpm = clampNum(p.tempoBpm, 40, 240);
      this.ensembleJitterBuffer.setTempoBpm(ens.tempoBpm);
    }
    const instrumentId = String(p.instrumentId || 'pearwood_lute').trim();
    const midiNote = clampNum(Math.floor(safeFinite(p.midiNote, 60)), 21, 108);
    const velocity = roundDeterministic(clampNum(p.velocity ?? 0.85, 0.05, 1.0), 4);

    const hasRoomBeatMs = p.roomBeatTickMs !== undefined;
    const rawRoomBeatTickMs = hasRoomBeatMs
      ? safeFinite(p.roomBeatTickMs, 0)
      : safeFinite(p.quantizedBeatTick, this.logicalTick) * this.ensembleJitterBuffer.getGridStepMs();
    const q = this.ensembleJitterBuffer.quantizeBeatTimestamp(rawRoomBeatTickMs);
    const quantizedBeatTick = hasRoomBeatMs
      ? q.beatSlotIndex
      : Math.max(0, Math.floor(safeFinite(p.quantizedBeatTick, q.beatSlotIndex)));

    this.ensembleJitterBuffer.ingestNotePacket(
      {
        noteEventId: `${envelope.id}:${quantizedBeatTick}`,
        peerId: peer.peerId,
        instrumentId,
        midiNote,
        velocity,
        roomBeatTickMs: rawRoomBeatTickMs
      },
      rawRoomBeatTickMs
    );

    ens.activePerformers[peer.peerId] = {
      peerId: peer.peerId,
      instrumentId,
      lastBeatTick: quantizedBeatTick,
      alignedRoomBeatTickMs: q.alignedRoomBeatTickMs,
      lastMidiNote: midiNote
    };

    const peersOnSameBeat = ens.recentTimelineNotes.filter(
      (n) => n.peerId !== peer.peerId && Math.abs(n.quantizedBeatTick - quantizedBeatTick) <= 0
    );
    const alignedWithOther =
      peersOnSameBeat.length > 0 ||
      ens.recentTimelineNotes.some(
        (n) => n.peerId !== peer.peerId && Math.abs(n.quantizedBeatTick - quantizedBeatTick) <= 1
      );
    if (alignedWithOther) {
      ens.harmonyComboCount += 1;
    }

    const distinctInstrumentsOnBeat = new Set([
      instrumentId,
      ...peersOnSameBeat.map((n) => n.instrumentId)
    ]);
    if (distinctInstrumentsOnBeat.size >= 4) {
      ens.quartetAlignedChords = Math.floor(safeFinite(ens.quartetAlignedChords, 0)) + 1;
    }

    ens.recentTimelineNotes.push({
      peerId: peer.peerId,
      instrumentId,
      midiNote,
      velocity,
      quantizedBeatTick,
      alignedRoomBeatTickMs: q.alignedRoomBeatTickMs
    });
    if (ens.recentTimelineNotes.length > 20) {
      ens.recentTimelineNotes.splice(0, ens.recentTimelineNotes.length - 20);
    }

    peer.transform.actionId = mapInstrumentToAvatarAction(instrumentId);
    peer.transform.heldToolId = instrumentId;

    return {
      ok: true,
      detail: {
        ensembleId,
        instrumentId,
        midiNote,
        velocity,
        roomBeatTickMs: q.alignedRoomBeatTickMs,
        quantizedBeatTick,
        jitterCorrectionMs: q.jitterCorrectionMs,
        harmonyComboCount: ens.harmonyComboCount,
        quartetAlignedChords: ens.quartetAlignedChords
      }
    };
  }

  _applySharedTabletopDiningOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const venueId = String(p.venueId || 'grand_banquet_hall_tideview').trim();
    const tableId = String(p.tableId || 'table_eight_immortals_01').trim();
    const tableKey = `${venueId}:${tableId}`;
    if (!this.worldState.diningTables[tableKey]) {
      this.worldState.diningTables[tableKey] = {
        tableKey,
        venueId,
        tableId,
        tableWorldPos: {
          x: roundDeterministic(p.tableWorldPos?.x ?? 18.0, 4),
          y: roundDeterministic(p.tableWorldPos?.y ?? 0.0, 4),
          z: roundDeterministic(p.tableWorldPos?.z ?? -4.0, 4)
        },
        seats: {
          seat_0: { occupantPeerId: '', dishId: '', drinkId: '', dishNameZh: '', status: 'empty' },
          seat_1: { occupantPeerId: '', dishId: '', drinkId: '', dishNameZh: '', status: 'empty' },
          seat_2: { occupantPeerId: '', dishId: '', drinkId: '', dishNameZh: '', status: 'empty' },
          seat_3: { occupantPeerId: '', dishId: '', drinkId: '', dishNameZh: '', status: 'empty' }
        },
        toastCount: 0,
        lastToastTick: 0,
        lastToastInitiatorPeerId: '',
        sharedDiningBuffId: ''
      };
    }

    const table = this.worldState.diningTables[tableKey];
    const op = String(p.operation || 'ORDER_DISH_AND_DRINK').toUpperCase();
    const seatChairOffsets = [
      { dx: 0.0, dz: -1.05, yawRad: 0.0, platterDx: 0.0, platterDz: -0.42 },
      { dx: 1.05, dz: 0.0, yawRad: -Math.PI / 2, platterDx: 0.42, platterDz: 0.0 },
      { dx: 0.0, dz: 1.05, yawRad: Math.PI, platterDx: 0.0, platterDz: 0.42 },
      { dx: -1.05, dz: 0.0, yawRad: Math.PI / 2, platterDx: -0.42, platterDz: 0.0 }
    ];

    const findOrAssignSeatIndex = (requestedIdx) => {
      for (let i = 0; i < 4; i++) {
        if (table.seats[`seat_${i}`].occupantPeerId === peer.peerId) return i;
      }
      if (typeof requestedIdx === 'number' && requestedIdx >= 0 && requestedIdx < 4) {
        const key = `seat_${Math.floor(requestedIdx)}`;
        if (!table.seats[key].occupantPeerId) return Math.floor(requestedIdx);
      }
      for (let i = 0; i < 4; i++) {
        if (!table.seats[`seat_${i}`].occupantPeerId) return i;
      }
      return -1;
    };

    if (op === 'LEAVE_SEAT') {
      for (let i = 0; i < 4; i++) {
        const s = table.seats[`seat_${i}`];
        if (s.occupantPeerId === peer.peerId) {
          s.occupantPeerId = '';
          s.status = 'empty';
        }
      }
      peer.transform.actionId = 'idle_breathe';
      return { ok: true, detail: { tableKey, operation: 'LEAVE_SEAT', peerId: peer.peerId } };
    }

    if (op === 'TRIGGER_TABLE_TOAST') {
      const seatedPeers = [];
      for (let i = 0; i < 4; i++) {
        const pid = table.seats[`seat_${i}`].occupantPeerId;
        if (pid && this.worldState.peers[pid]) {
          seatedPeers.push(pid);
          table.seats[`seat_${i}`].status = 'toasting';
          this.worldState.peers[pid].transform.actionId = 'seated_table_dining_toast';
        }
      }
      if (seatedPeers.length === 0) {
        return { ok: false, reasonCode: 'NO_PEERS_SEATED_AT_TABLE', detail: { tableKey } };
      }
      table.toastCount += 1;
      table.lastToastTick = this.logicalTick;
      table.lastToastInitiatorPeerId = peer.peerId;
      table.sharedDiningBuffId = 'buff_v19_shared_feast_camaraderie';
      return {
        ok: true,
        detail: {
          tableKey,
          operation: 'TRIGGER_TABLE_TOAST',
          toastCount: table.toastCount,
          toastingPeerIds: seatedPeers,
          synchronizedActionId: 'seated_table_dining_toast',
          sharedDiningBuffId: table.sharedDiningBuffId
        }
      };
    }

    const seatIdx = findOrAssignSeatIndex(p.seatIndex);
    if (seatIdx < 0) {
      return { ok: false, reasonCode: 'DINING_TABLE_FULL_4_SEATS', detail: { tableKey } };
    }
    const seatRecord = table.seats[`seat_${seatIdx}`];
    const off = seatChairOffsets[seatIdx];
    seatRecord.occupantPeerId = peer.peerId;
    seatRecord.status = 'seated';

    peer.transform.shipParentId = '';
    peer.transform.x = roundDeterministic(table.tableWorldPos.x + off.dx, 4);
    peer.transform.y = roundDeterministic(table.tableWorldPos.y, 4);
    peer.transform.z = roundDeterministic(table.tableWorldPos.z + off.dz, 4);
    peer.transform.yawRad = roundDeterministic(off.yawRad, 4);
    peer.transform.actionId = 'sit_chair';

    if (op === 'ORDER_DISH_AND_DRINK') {
      const priceGold = clampNum(Math.round(safeFinite(p.priceGold, 18)), 0, 80);
      if (peer.walletGold < priceGold) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_GOLD_FOR_DISH',
          detail: { walletGold: peer.walletGold, priceGold }
        };
      }
      peer.walletGold -= priceGold;
      const dishId = CANONICAL_24_3D_TABLEWARE_DISHES_V19.includes(p.dishId)
        ? p.dishId
        : CANONICAL_24_3D_TABLEWARE_DISHES_V19[seatIdx % CANONICAL_24_3D_TABLEWARE_DISHES_V19.length];
      const drinkId = String(p.drinkId || 'dish_21_oak_tankard_amber_barley_ale');
      seatRecord.dishId = dishId;
      seatRecord.drinkId = drinkId;
      seatRecord.dishNameZh = String(p.dishNameZh || dishId);
      seatRecord.platterWorldPos = {
        x: roundDeterministic(table.tableWorldPos.x + off.platterDx, 4),
        y: roundDeterministic(table.tableWorldPos.y + 0.82, 4),
        z: roundDeterministic(table.tableWorldPos.z + off.platterDz, 4)
      };
      seatRecord.status = 'dining';
      peer.transform.actionId = 'seated_table_dining_eat';
      peer.transform.heldToolId = drinkId;
    }

    return {
      ok: true,
      detail: {
        tableKey,
        operation: op,
        seatIndex: seatIdx,
        peerId: peer.peerId,
        dishId: seatRecord.dishId,
        drinkId: seatRecord.drinkId
      }
    };
  }

  _applyTacticalCombatIntentOnHost(peer, envelope) {
    return arbitrateTacticalCombatTurnAction(this.worldState, peer.peerId, envelope.payload || {}, {
      seq: envelope.seq
    });
  }

  _applyMerchantOrAuctionTxOnHost(peer, envelope) {
    const p = envelope.payload || {};
    const txKind = String(p.txKind || 'AUCTION_BID').toUpperCase();
    const idempotencyKey = String(p.idempotencyKey || `${peer.peerId}:${envelope.seq}`);
    if (this._processedTxKeys.has(idempotencyKey)) {
      return { ok: false, reasonCode: 'DUPLICATE_TRANSACTION_KEY', detail: { idempotencyKey } };
    }

    if (txKind === 'MERCHANT_BUY') {
      const merchantId = String(p.merchantId || 'merchant_royal_quartermaster').trim();
      const itemId = String(p.itemId || '').trim();
      const qty = Math.max(1, Math.floor(safeFinite(p.quantity, 1)));
      const mStock = this.worldState.merchantStocks[merchantId];
      const slot = mStock?.items?.[itemId];
      if (!slot || slot.quantity < qty) {
        return {
          ok: false,
          reasonCode: 'MERCHANT_OUT_OF_STOCK',
          detail: { merchantId, itemId, available: slot?.quantity || 0, requested: qty }
        };
      }
      const totalCost = slot.unitPriceGold * qty;
      if (peer.walletGold < totalCost) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_WALLET_GOLD',
          detail: { walletGold: peer.walletGold, requiredGold: totalCost }
        };
      }
      // Atomic anti-double-spend deduction
      peer.walletGold -= totalCost;
      slot.quantity -= qty;
      peer.inventory[itemId] = Math.floor(safeFinite(peer.inventory[itemId], 0)) + qty;
      this._processedTxKeys.add(idempotencyKey);
      return {
        ok: true,
        detail: {
          txKind: 'MERCHANT_BUY',
          merchantId,
          itemId,
          quantity: qty,
          totalCost,
          remainingStock: slot.quantity,
          remainingWalletGold: peer.walletGold
        }
      };
    }

    if (txKind === 'AUCTION_BID') {
      const lotId = String(p.lotId || '').trim();
      const lot = this.worldState.auctionLots[lotId];
      if (!lot || lot.closed) {
        return { ok: false, reasonCode: 'AUCTION_LOT_UNAVAILABLE', detail: { lotId } };
      }
      const bidGold = Math.round(safeFinite(p.bidGold, 0));
      const minRequiredBid =
        lot.bidCount === 0
          ? lot.startingBidGold
          : lot.currentHighBidGold + lot.minIncrementGold;

      if (bidGold < minRequiredBid) {
        return {
          ok: false,
          reasonCode: 'BID_BELOW_CURRENT_HIGH_OR_INCREMENT',
          detail: {
            lotId,
            bidGold,
            minRequiredBid,
            currentHighBidGold: lot.currentHighBidGold,
            highBidderPeerId: lot.highBidderPeerId
          }
        };
      }

      // If current high bidder is raising their own bid, only charge the delta
      const isSelfRaise = lot.highBidderPeerId === peer.peerId;
      const neededFromWallet = isSelfRaise ? bidGold - lot.currentHighBidGold : bidGold;

      if (peer.walletGold < neededFromWallet) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_GOLD_FOR_AUCTION_ESCROW',
          detail: { lotId, walletGold: peer.walletGold, neededFromWallet }
        };
      }

      // Refund previous high bidder's escrowed gold atomically before locking new high bid
      if (lot.highBidderPeerId && !isSelfRaise) {
        const prevLeader = this.worldState.peers[lot.highBidderPeerId];
        if (prevLeader) {
          prevLeader.walletGold += lot.currentHighBidGold;
          prevLeader.escrowedAuctionGold = Math.max(
            0,
            prevLeader.escrowedAuctionGold - lot.currentHighBidGold
          );
        }
      }

      peer.walletGold -= neededFromWallet;
      peer.escrowedAuctionGold += neededFromWallet;
      lot.currentHighBidGold = bidGold;
      lot.highBidderPeerId = peer.peerId;
      lot.bidCount += 1;
      lot.bidHistory.push({
        bidIndex: lot.bidCount,
        peerId: peer.peerId,
        bidGold
      });
      this._processedTxKeys.add(idempotencyKey);

      return {
        ok: true,
        detail: {
          txKind: 'AUCTION_BID',
          lotId,
          highBidderPeerId: peer.peerId,
          currentHighBidGold: bidGold,
          bidCount: lot.bidCount
        }
      };
    }

    return { ok: false, reasonCode: 'UNSUPPORTED_TX_KIND', detail: { txKind } };
  }

  /* ------------------------------------------------------------------------
   * 房主物理步进（多人共乘双桅/卡拉维尔帆船航行耦合积分）与客户端状态应用
   * ------------------------------------------------------------------------ */

  stepAuthoritativeSimulation(dtSec = 1 / 60, options = {}) {
    const dt = clampNum(dtSec, 0.0001, 0.25);
    this.logicalTick += 1;
    if (!this.isHost) return this.worldState;

    if (!this.joinedRoom) return this.worldState;
    this.worldClock.tick(dt);
    this.worldState.worldClockHour = roundDeterministic(
      ((this.worldClock.getTotalGameSeconds() % 86400) + 86400) % 86400 / 3600,
      4
    );

    let anyShipMoved = false;
    for (const ship of Object.values(this.worldState.ships)) {
      const mainRatio = safeFinite(ship.sailTrimRatio, 0);
      const jibRatio = safeFinite(ship.jibTrimRatio, 0);
      const combinedSailRatio = clampNum(
        jibRatio > 0 ? mainRatio * 0.72 + jibRatio * 0.36 : mainRatio,
        0,
        1.08
      );
      const hasSailPower = combinedSailRatio > 0.001;
      const hasTurn = Math.abs(ship.rudderAngleRad) > 0.0005;
      if (!hasSailPower && !hasTurn && Math.abs(ship.speedMps) < 0.001) continue;

      const windAngleDiff =
        ship.windDirectionRad - ship.headingRad - safeFinite(ship.mainsailAngleRad, 0) * 0.35;
      const windEfficiency = clampNum(0.58 + 0.42 * Math.cos(windAngleDiff), 0.24, 1.0);
      const synergyMult = clampNum(safeFinite(ship.crewSynergyMultiplier, 1.0), 1.0, 1.45);
      const targetSpeed = ship.maxHullSpeedMps * combinedSailRatio * windEfficiency * synergyMult;
      ship.speedMps = roundDeterministic(
        ship.speedMps + (targetSpeed - ship.speedMps) * Math.min(1, dt * 2.4),
        4
      );

      // Rudder angular velocity scales cleanly with forward water flow over rudder
      const speedTurnFactor = clampNum(ship.speedMps / Math.max(1, ship.maxHullSpeedMps), 0.15, 1.0);
      ship.headingRad = roundDeterministic(
        ship.headingRad + ship.rudderAngleRad * speedTurnFactor * 0.85 * dt,
        4
      );

      const cosH = Math.cos(ship.headingRad);
      const sinH = Math.sin(ship.headingRad);
      ship.x = roundDeterministic(ship.x + Math.sin(ship.headingRad) * ship.speedMps * dt, 4);
      ship.z = roundDeterministic(ship.z + Math.cos(ship.headingRad) * ship.speedMps * dt, 4);
      anyShipMoved = true;

      // Move all aboard teammates deterministically with the shared vessel deck
      for (const peer of Object.values(this.worldState.peers)) {
        if (peer.transform.shipParentId === ship.shipId) {
          const off = peer.transform.localDeckOffset || { x: 0, y: 0, z: 0 };
          peer.transform.x = roundDeterministic(ship.x + off.x * cosH - off.z * sinH, 4);
          peer.transform.y = roundDeterministic(ship.y + off.y, 4);
          peer.transform.z = roundDeterministic(ship.z + off.x * sinH + off.z * cosH, 4);
          peer.transform.vx = roundDeterministic(Math.sin(ship.headingRad) * ship.speedMps, 4);
          peer.transform.vz = roundDeterministic(Math.cos(ship.headingRad) * ship.speedMps, 4);
          peer.transform.yawRad = ship.headingRad;
        }
      }
    }

    if (anyShipMoved && options.broadcastSnapshot !== false) {
      this._bumpRevisionAndBroadcastSnapshot();
    }

    return this.worldState;
  }

  _applyAuthoritativeWorldSnapshotOnClient(incomingWorldState, incomingRevision, options = {}) {
    const rev = Math.floor(safeFinite(incomingRevision, 0));
    if (!options.forceOverwrite && rev < this.stateRevision) return;
    this.stateRevision = rev;
    this.worldState = sanitizeDeterministicValue(incomingWorldState);
    const nowMs = Date.now();
    for (const peer of Object.values(this.worldState.peers || {})) {
      if (peer.peerId !== this.localPeerId && peer.transform) {
        this._feedLocalReplicators({
          peerId: peer.peerId,
          timestampMs: nowMs,
          transform: peer.transform,
          appearance: peer.appearance
        });
      }
    }
  }

  _applyFastPoseDeltaOnClient(fastPoseUpdate) {
    if (!fastPoseUpdate || !fastPoseUpdate.peerId) return;
    const targetPeer = this.worldState.peers[fastPoseUpdate.peerId];
    if (targetPeer && fastPoseUpdate.transform) {
      targetPeer.transform = sanitizeDeterministicValue(fastPoseUpdate.transform);
    }
    if (fastPoseUpdate.peerId !== this.localPeerId) {
      this._feedLocalReplicators(fastPoseUpdate);
    }
  }

  _feedLocalReplicators(posePacket) {
    for (const rep of this._poseReplicators) {
      rep.ingestAuthoritativePose(posePacket);
    }
  }

  _syncAllRemotePeersToLocalReplicators() {
    if (this._poseReplicators.size === 0) return;
    const nowMs = Date.now();
    for (const peer of Object.values(this.worldState.peers || {})) {
      if (peer.peerId !== this.localPeerId && peer.transform) {
        this._feedLocalReplicators({
          peerId: peer.peerId,
          timestampMs: nowMs,
          transform: peer.transform,
          appearance: peer.appearance
        });
      }
    }
  }

  computeWorldStateHash() {
    // Exclude ephemeral fast-channel transforms only if explicitly requested; by default hash full canonical worldState!
    return computeDeterministicFnv1a32(this.worldState);
  }

  computeReliableDomainStateHash() {
    const reliableProjection = {
      roomId: this.worldState.roomId,
      worldSeed: this.worldState.worldSeed,
      stateRevision: this.worldState.stateRevision,
      peers: Object.fromEntries(
        Object.entries(this.worldState.peers).map(([pid, p]) => [
          pid,
          {
            peerId: p.peerId,
            displayNameZh: p.displayNameZh,
            role: p.role,
            slotIndex: p.slotIndex,
            walletGold: p.walletGold,
            escrowedAuctionGold: p.escrowedAuctionGold,
            appearance: p.appearance,
            inventory: p.inventory,
            shipParentId: p.transform?.shipParentId || ''
          }
        ])
      ),
      cottages: this.worldState.cottages,
      ships: this.worldState.ships,
      bardEnsembles: this.worldState.bardEnsembles,
      diningTables: this.worldState.diningTables,
      tacticalEncounters: this.worldState.tacticalEncounters,
      merchantStocks: this.worldState.merchantStocks,
      auctionLots: this.worldState.auctionLots
    };
    return computeDeterministicFnv1a32(reliableProjection);
  }

  /* ------------------------------------------------------------------------
   * V19 四大联机协同场景便捷高层 API
   * ------------------------------------------------------------------------ */

  syncPeerAppearanceAndFashionV19(appearanceSpec = {}, options = {}) {
    const compactPayload = encodePeerAppearanceAndFashionSyncV19(appearanceSpec, {
      mode: options.mode === 'delta' ? 'delta' : 'full'
    });
    const packetBytes = measureEncodedAppearancePacketBytes(compactPayload);
    const submitRes = this.submitCommand(
      NETCODE_COMMAND_TYPES.PEER_APPEARANCE_AND_FASHION_SYNC_V19,
      compactPayload,
      options
    );
    return { ...submitRes, compactPayload, packetBytes };
  }

  submitBardEnsembleNoteV19(noteSpec = {}, options = {}) {
    return this.submitCommand(
      NETCODE_COMMAND_TYPES.BARD_ENSEMBLE_NOTE_EVENT,
      {
        ensembleId: noteSpec.ensembleId || 'tavern_hearth_jam',
        venueKind: noteSpec.venueKind || 'tavern_stage',
        tempoBpm: noteSpec.tempoBpm ?? this.ensembleJitterBuffer.tempoBpm,
        instrumentId: noteSpec.instrumentId || 'pearwood_lute',
        midiNote: noteSpec.midiNote ?? 60,
        velocity: noteSpec.velocity ?? 0.88,
        roomBeatTickMs: noteSpec.roomBeatTickMs ?? 0
      },
      options
    );
  }

  submitMultiCrewVesselSync(vesselSpec = {}, options = {}) {
    return this.submitCommand(
      NETCODE_COMMAND_TYPES.MULTI_CREW_VESSEL_HELM_SAIL_SYNC,
      vesselSpec,
      options
    );
  }

  submitSharedTabletopDiningSync(diningSpec = {}, options = {}) {
    return this.submitCommand(
      NETCODE_COMMAND_TYPES.SHARED_TABLETOP_DINING_SYNC,
      diningSpec,
      options
    );
  }

  registerTacticalCombatEncounter(encounterId, spec = {}) {
    if (!this.isHost) return null;
    const eid = String(encounterId || 'enc_bg3_coop_01').trim();
    const rawActors =
      Array.isArray(spec.combatants) && spec.combatants.length > 0
        ? spec.combatants
        : Object.keys(this.worldState.peers).map((pid, idx) => ({
            actorId: pid,
            isPlayer: true,
            initiativeRoll: 18 - idx * 2,
            dexScore: 14
          }));

    const sorted = [...rawActors].sort(
      (a, b) =>
        safeFinite(b.initiativeRoll, 10) - safeFinite(a.initiativeRoll, 10) ||
        safeFinite(b.dexScore, 10) - safeFinite(a.dexScore, 10) ||
        String(a.actorId).localeCompare(String(b.actorId))
    );

    const actorStates = {};
    for (const act of sorted) {
      const aid = String(act.actorId).trim();
      actorStates[aid] = {
        actorId: aid,
        isPlayer: act.isPlayer !== false,
        archetypeId: String(
          act.archetypeId || (act.isPlayer !== false ? 'player_adventurer' : 'hostile_mob')
        ),
        isProtectedFriendlyCritter: Boolean(
          act.isProtectedFriendlyCritter || PROTECTED_CRITTER_SET.has(String(act.archetypeId || ''))
        ),
        hp: Math.max(1, Math.round(safeFinite(act.hp, 28))),
        maxHp: Math.max(1, Math.round(safeFinite(act.maxHp, 28))),
        initiativeRoll: Math.round(safeFinite(act.initiativeRoll, 12)),
        dexScore: Math.round(safeFinite(act.dexScore, 12)),
        actionPoints: 1,
        bonusActionPoints: 1,
        reactionPoints: 1,
        movementRemainingM: roundDeterministic(safeFinite(act.movementBudgetM, 9.0), 2),
        maxMovementM: roundDeterministic(safeFinite(act.movementBudgetM, 9.0), 2)
      };
    }

    const enc = {
      encounterId: eid,
      strictTurnOrder: spec.strictTurnOrder !== false,
      allowSharedInitiativeCluster: Boolean(spec.allowSharedInitiativeCluster ?? false),
      roundNumber: 1,
      initiativeOrder: sorted.map((a) => String(a.actorId)),
      activeTurnIndex: 0,
      actorStates,
      submittedIntents: [],
      deterministicActionQueue: [],
      encounterLockstepHash: ''
    };
    enc.encounterLockstepHash = computeDeterministicFnv1a32(enc.deterministicActionQueue);
    this.worldState.tacticalEncounters[eid] = enc;
    this._bumpRevisionAndBroadcastSnapshot();
    return enc;
  }

  async simulateUnexpectedNetworkDrop() {
    if (this.transport) {
      if (this.transport instanceof BroadcastChannelLocalCoopTransportAdapter) {
        if (this.transport._bc) {
          this.transport._bc.close();
          this.transport._bc = null;
        }
        if (this.transport._fallbackListener) {
          const bus = FALLBACK_LOCAL_TAB_BUS_MAP.get(this.transport._channelName());
          bus?.delete(this.transport._fallbackListener);
          this.transport._fallbackListener = null;
        }
        this.transport.discoveredPeers.clear();
        this.transport.connected = false;
      } else {
        await this.transport.disconnect();
      }
    }
    this.joinedRoom = false;
    return { ok: true, droppedPeerId: this.localPeerId };
  }

  async requestReconnectResync() {
    if (!this.transport.connected) {
      await this.transport.connect({ roomId: this.roomId });
    }
    const req = {
      kind: NETCODE_MESSAGE_KINDS.RECONNECT_RESYNC_REQUEST,
      protocol: NETCODE_PROTOCOL_VERSION,
      roomId: this.roomId,
      fromPeerId: this.localPeerId,
      displayNameZh: this.displayNameZh,
      lastLocalOutSeq: this.localOutSeq,
      lastStateRevision: this.stateRevision,
      timestampMs: Date.now()
    };
    if (this.hostPeerId) {
      this.transport.sendToPeer(this.hostPeerId, req, NETCODE_CHANNELS.RELIABLE_ORDERED);
    } else {
      this.transport.broadcast(req, NETCODE_CHANNELS.RELIABLE_ORDERED);
    }
    return { ok: true, requestedFromHost: this.hostPeerId || '*' };
  }
}

/**
 * BG3 回合制战术战斗确定性行动队列与友好小动物保护权威仲裁器
 * 权威校验先攻顺序、主动作/附赠动作/反应/移动距离预算、友好受保护小动物免伤铁律，
 * 并维护全端一致的确定性行动队列与锁步哈希 (encounterLockstepHash)。
 */
export function arbitrateTacticalCombatTurnAction(
  sessionOrWorldState,
  peerId,
  actionPayload = {},
  options = {}
) {
  const worldState =
    sessionOrWorldState?.worldState && typeof sessionOrWorldState.worldState === 'object'
      ? sessionOrWorldState.worldState
      : sessionOrWorldState;
  if (!worldState || typeof worldState !== 'object') {
    return { ok: false, reasonCode: 'INVALID_WORLD_STATE' };
  }

  const p = actionPayload || {};
  const encounterId = String(p.encounterId || 'enc_default').trim();
  if (!worldState.tacticalEncounters[encounterId]) {
    const peerIds = Object.keys(worldState.peers || {}).sort();
    const actorStates = {};
    for (const pid of peerIds) {
      actorStates[pid] = {
        actorId: pid,
        isPlayer: true,
        archetypeId: 'player_adventurer',
        isProtectedFriendlyCritter: false,
        hp: 30,
        maxHp: 30,
        initiativeRoll: 15,
        dexScore: 14,
        actionPoints: 1,
        bonusActionPoints: 1,
        reactionPoints: 1,
        movementRemainingM: 9.0,
        maxMovementM: 9.0
      };
    }
    worldState.tacticalEncounters[encounterId] = {
      encounterId,
      strictTurnOrder: p.allowConcurrentCoopTurn === false,
      allowSharedInitiativeCluster: Boolean(p.allowConcurrentCoopTurn ?? true),
      roundNumber: 1,
      initiativeOrder: peerIds.length > 0 ? peerIds : [peerId],
      activeTurnIndex: 0,
      actorStates,
      submittedIntents: [],
      deterministicActionQueue: [],
      encounterLockstepHash: ''
    };
  }

  const enc = worldState.tacticalEncounters[encounterId];
  const actorId = String(p.actorId || peerId).trim();
  const intentKind = String(p.intentKind || 'ATTACK').toUpperCase();
  const enforceTurnOrder =
    p.allowConcurrentCoopTurn === false ||
    (enc.strictTurnOrder === true && p.allowConcurrentCoopTurn !== true);
  const currentTurnActor = enc.initiativeOrder[enc.activeTurnIndex] || actorId;

  if (enforceTurnOrder && intentKind !== 'REACTION' && currentTurnActor !== actorId) {
    return {
      ok: false,
      reasonCode: 'NOT_YOUR_INITIATIVE_TURN',
      detail: { encounterId, currentTurnPeer: currentTurnActor, attemptedBy: actorId }
    };
  }

  if (!enc.actorStates) enc.actorStates = {};
  if (!enc.actorStates[actorId]) {
    enc.actorStates[actorId] = {
      actorId,
      isPlayer: true,
      archetypeId: 'player_adventurer',
      isProtectedFriendlyCritter: false,
      hp: 30,
      maxHp: 30,
      actionPoints: 1,
      bonusActionPoints: 1,
      reactionPoints: 1,
      movementRemainingM: 9.0,
      maxMovementM: 9.0
    };
  }
  const actor = enc.actorStates[actorId];

  const targetId = String(p.targetId || '').trim();
  const targetArchetype = String(
    p.targetArchetypeId || enc.actorStates?.[targetId]?.archetypeId || ''
  ).trim();
  const targetIsProtected = Boolean(
    p.targetIsProtectedFriendlyCritter === true ||
      enc.actorStates?.[targetId]?.isProtectedFriendlyCritter === true ||
      PROTECTED_CRITTER_SET.has(targetArchetype) ||
      PROTECTED_CRITTER_SET.has(targetId)
  );
  const isHarmfulIntent =
    intentKind === 'ATTACK' ||
    intentKind === 'MAIN_ACTION_ATTACK' ||
    intentKind === 'OFFENSIVE_SPELL' ||
    (intentKind === 'CAST_SPELL' && p.isHarmful !== false && Boolean(targetId));

  if (isHarmfulIntent && targetIsProtected) {
    return {
      ok: false,
      reasonCode: 'PROTECTED_FRIENDLY_CRITTER_IMMUNE',
      detail: { encounterId, actorId, targetId, targetArchetype }
    };
  }

  const enforceResources = p.enforceActionEconomy !== false && enc.strictTurnOrder === true;
  if (intentKind === 'MOVE') {
    const moveDistM = roundDeterministic(Math.max(0, safeFinite(p.distanceM, 1.5)), 2);
    if (enforceResources && actor.movementRemainingM + 1e-6 < moveDistM) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_MOVEMENT_BUDGET',
        detail: { availableM: actor.movementRemainingM, requestedM: moveDistM }
      };
    }
    actor.movementRemainingM = roundDeterministic(
      Math.max(0, actor.movementRemainingM - moveDistM),
      2
    );
  } else if (intentKind === 'BONUS_ACTION') {
    if (enforceResources && actor.bonusActionPoints < 1) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_BONUS_ACTION_POINTS',
        detail: { actorId, bonusActionPoints: actor.bonusActionPoints }
      };
    }
    actor.bonusActionPoints = Math.max(0, actor.bonusActionPoints - 1);
  } else if (intentKind === 'REACTION') {
    if (enforceResources && actor.reactionPoints < 1) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_REACTION_POINTS',
        detail: { actorId, reactionPoints: actor.reactionPoints }
      };
    }
    actor.reactionPoints = Math.max(0, actor.reactionPoints - 1);
  } else if (intentKind !== 'END_TURN') {
    const apCost = Math.max(0, Math.floor(safeFinite(p.actionPointCost, 1)));
    if (enforceResources && actor.actionPoints < apCost) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_ACTION_POINTS',
        detail: { actorId, availableAp: actor.actionPoints, requiredAp: apCost }
      };
    }
    actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
  }

  if (!Array.isArray(enc.deterministicActionQueue)) {
    enc.deterministicActionQueue = [];
  }
  const queueIndex = enc.deterministicActionQueue.length + 1;
  const rollDigest = computeDeterministicFnv1a32(
    `${worldState.worldSeed || 'SEED'}:${encounterId}:${enc.roundNumber}:${queueIndex}:${actorId}:${intentKind}:${targetId}`
  );
  const deterministicD20 = (Number.parseInt(rollDigest.slice(0, 4), 16) % 20) + 1;
  let resolvedDamage = 0;
  if (isHarmfulIntent && targetId && enc.actorStates?.[targetId]) {
    const baseDmg = clampNum(Math.round(safeFinite(p.baseDamage, 7)), 1, 45);
    resolvedDamage = deterministicD20 >= 8 ? baseDmg : 0;
    enc.actorStates[targetId].hp = Math.max(0, enc.actorStates[targetId].hp - resolvedDamage);
  }

  const intentRecord = {
    queueIndex,
    seq: Math.max(1, Math.floor(safeFinite(options.seq, queueIndex))),
    peerId,
    actorId,
    roundNumber: enc.roundNumber,
    intentKind,
    abilityId: String(p.abilityId || 'basic_strike'),
    targetId,
    deterministicD20,
    resolvedDamage
  };

  enc.submittedIntents.push(intentRecord);
  if (enc.submittedIntents.length > 24) {
    enc.submittedIntents.shift();
  }
  enc.deterministicActionQueue.push(intentRecord);
  if (enc.deterministicActionQueue.length > 48) {
    enc.deterministicActionQueue.shift();
  }

  if (intentKind === 'END_TURN') {
    enc.activeTurnIndex = (enc.activeTurnIndex + 1) % Math.max(1, enc.initiativeOrder.length);
    const nextActorId = enc.initiativeOrder[enc.activeTurnIndex];
    if (enc.activeTurnIndex === 0) {
      enc.roundNumber += 1;
    }
    if (nextActorId && enc.actorStates[nextActorId]) {
      const nextAct = enc.actorStates[nextActorId];
      nextAct.actionPoints = 1;
      nextAct.bonusActionPoints = 1;
      nextAct.reactionPoints = 1;
      nextAct.movementRemainingM = nextAct.maxMovementM || 9.0;
    }
  }

  enc.encounterLockstepHash = computeDeterministicFnv1a32(enc.deterministicActionQueue);

  if (sessionOrWorldState instanceof AuthoritativeRoomSession && sessionOrWorldState.isHost) {
    sessionOrWorldState._bumpRevisionAndBroadcastSnapshot();
  }

  return {
    ok: true,
    detail: {
      ...intentRecord,
      activeTurnPeerId: enc.initiativeOrder[enc.activeTurnIndex] || '',
      roundNumber: enc.roundNumber,
      encounterLockstepHash: enc.encounterLockstepHash
    }
  };
}

/**
 * 断线重连一键快照追平仲裁器 (resyncReconnectingPeerSnapshot)
 * 支持掉线节点重新接入传输总线并从权威 Host 拉取最新完整世界快照，使全房间哈希 100.00% 一致。
 */
export async function resyncReconnectingPeerSnapshot(
  hostSession,
  reconnectingClientOrPeerId,
  _options = {}
) {
  if (!hostSession || !hostSession.isHost) {
    return { ok: false, reasonCode: 'HOST_SESSION_REQUIRED' };
  }

  if (
    reconnectingClientOrPeerId &&
    typeof reconnectingClientOrPeerId === 'object' &&
    reconnectingClientOrPeerId instanceof AuthoritativeRoomSession
  ) {
    const client = reconnectingClientOrPeerId;
    client.hostPeerId = hostSession.localPeerId;
    await client.requestReconnectResync();

    if (client.computeWorldStateHash() !== hostSession.computeWorldStateHash()) {
      const bundle = hostSession._handleReconnectResyncRequestOnHost({
        fromPeerId: client.localPeerId,
        displayNameZh: client.displayNameZh,
        lastLocalOutSeq: client.localOutSeq
      });
      if (bundle) {
        client._handleIncomingWireFrame(bundle);
      }
    }
    const hostHash = hostSession.computeWorldStateHash();
    const clientHash = client.computeWorldStateHash();
    return {
      ok: hostHash === clientHash,
      peerId: client.localPeerId,
      stateRevision: client.stateRevision,
      hostStateHash: hostHash,
      clientStateHash: clientHash
    };
  }

  const peerId = String(reconnectingClientOrPeerId || '').trim();
  const bundle = hostSession._handleReconnectResyncRequestOnHost({ fromPeerId: peerId });
  return {
    ok: Boolean(bundle),
    peerId,
    stateRevision: hostSession.stateRevision,
    hostStateHash: hostSession.computeWorldStateHash(),
    bundle
  };
}

/**
 * 为同桌共餐状态构建 100% 阶梯微体素八仙桌与四席三维器皿菜肴群组 (零光滑几何原语)
 */
export function buildSharedDiningTable3DPlatters(tableState = {}) {
  const tableGroup = new THREE.Group();
  tableGroup.name = `shared_dining_table_${tableState.tableId || 'table'}`;
  const tabletop = buildSteppedMicroVoxelBoxMesh(1.36, 0.08, 1.36, '#5c3a21');
  tabletop.position.set(0, 0.78, 0);
  tableGroup.add(tabletop);

  const seats = tableState.seats || {};
  let spawnedPlatterCount = 0;
  const platterPalette = ['#eef2f5', '#9e2a2b', '#d4a454', '#2a9d8f'];
  const seatEntries = Object.entries(seats).sort(([a], [b]) => a.localeCompare(b));
  for (let i = 0; i < seatEntries.length; i++) {
    const [, s] = seatEntries[i];
    if (!s || !s.dishId) continue;
    const dishBase = buildSteppedMicroVoxelBoxMesh(0.32, 0.05, 0.32, platterPalette[i % 4]);
    const foodMound = buildSteppedMicroVoxelBoxMesh(0.22, 0.1, 0.22, '#c84b31');
    foodMound.position.set(0, 0.075, 0);
    const goblet = buildSteppedMicroVoxelBoxMesh(0.09, 0.14, 0.09, '#d4a454');
    goblet.position.set(0.2, 0.07, -0.08);
    const seatPlatter = new THREE.Group();
    seatPlatter.name = `platter_${s.dishId}`;
    seatPlatter.add(dishBase, foodMound, goblet);
    const relX = safeFinite(s.platterWorldPos?.x, 0) - safeFinite(tableState.tableWorldPos?.x, 0);
    const relZ = safeFinite(s.platterWorldPos?.z, 0) - safeFinite(tableState.tableWorldPos?.z, 0);
    seatPlatter.position.set(relX, 0.82, relZ);
    tableGroup.add(seatPlatter);
    spawnedPlatterCount += 1;
  }
  tableGroup.userData.spawnedPlatterCount = spawnedPlatterCount;
  return tableGroup;
}

/* ============================================================================
 * 4. 远端联机队友三维平滑插值、断包阻尼外推与阶梯微体素名牌控制器
 *    (RemotePeerAvatarReplicator3D — 100ms Jitter Buffer + Cubic Hermite + 0 Smooth Primitives)
 * ============================================================================ */

function buildSteppedMicroVoxelBoxMesh(w, h, d, hexColor) {
  const geom = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(sanitizeHexColor(hexColor, '#8b7355')),
    roughness: 0.78,
    metalness: 0.12
  });
  return new THREE.Mesh(geom, mat);
}

export class RemotePeerAvatarReplicator3D {
  constructor(options = {}) {
    this.className = 'RemotePeerAvatarReplicator3D';
    this.id = String(options.id || `remote_replicator_${Math.random().toString(36).slice(2, 9)}`);
    this.localPeerId = String(options.localPeerId || '');
    this.interpolationDelayMs = clampNum(options.interpolationDelayMs ?? 100, 20, 400);
    this.maxExtrapolationMs = clampNum(options.maxExtrapolationMs ?? 250, 40, 600);
    this.maxBufferSnapshots = Math.max(8, Math.floor(safeFinite(options.maxBufferSnapshots, 32)));
    this.sceneRoot = options.sceneRoot || new THREE.Group();

    this.remoteAvatars = new Map(); // peerId -> avatarTrackState
  }

  _ensureRemoteAvatarRig(peerId, appearance = null) {
    if (this.remoteAvatars.has(peerId)) {
      const existing = this.remoteAvatars.get(peerId);
      if (appearance) this.applyPeerAppearance3D(peerId, appearance);
      return existing;
    }

    // 100% Stepped Micro-Voxel Rig (THREE.BoxGeometry only — strictly ZERO smooth primitives!)
    const rootGroup = new THREE.Group();
    rootGroup.name = `remote_peer_voxel_avatar_${peerId}`;

    const skinHex = appearance?.faceSculpt?.skinToneHex || '#e8bfa2';
    const tunicHex = appearance?.fashionSlots?.chest_tunic?.primaryDyeHex || '#5c3a21';
    const trimHex = appearance?.fashionSlots?.chest_tunic?.secondaryDyeHex || '#d4a454';
    const cloakHex = appearance?.fashionSlots?.cloak_cape?.primaryDyeHex || '#7c2d12';
    const bootHex = appearance?.fashionSlots?.boots?.primaryDyeHex || '#2b1d12';

    const torsoMesh = buildSteppedMicroVoxelBoxMesh(0.46, 0.58, 0.26, tunicHex);
    torsoMesh.position.set(0, 0.96, 0);

    const hairHex =
      appearance?.faceMorphSpec?.hairColorHex || appearance?.faceSculpt?.hairColorHex || '#3b281e';
    const eyeHex =
      appearance?.faceMorphSpec?.eyeColorHex || appearance?.faceSculpt?.eyeColorHex || '#2e6f95';

    const headMesh = buildSteppedMicroVoxelBoxMesh(0.36, 0.36, 0.36, skinHex);
    headMesh.position.set(0, 1.46, 0);

    const hairCapMesh = buildSteppedMicroVoxelBoxMesh(0.38, 0.14, 0.38, hairHex);
    hairCapMesh.position.set(0, 0.16, -0.01);
    const leftEyePip = buildSteppedMicroVoxelBoxMesh(0.06, 0.05, 0.03, eyeHex);
    leftEyePip.position.set(-0.08, 0.02, 0.18);
    const rightEyePip = buildSteppedMicroVoxelBoxMesh(0.06, 0.05, 0.03, eyeHex);
    rightEyePip.position.set(0.08, 0.02, 0.18);
    headMesh.add(hairCapMesh, leftEyePip, rightEyePip);

    const cloakMesh = buildSteppedMicroVoxelBoxMesh(0.48, 0.64, 0.08, cloakHex);
    cloakMesh.position.set(0, 0.94, -0.17);

    const backInstrumentMesh = buildSteppedMicroVoxelBoxMesh(0.18, 0.48, 0.09, '#8c6a3b');
    backInstrumentMesh.position.set(0.08, 1.04, -0.23);
    backInstrumentMesh.rotation.z = 0.36;

    const leftArmMesh = buildSteppedMicroVoxelBoxMesh(0.15, 0.52, 0.15, tunicHex);
    leftArmMesh.position.set(-0.32, 0.96, 0);

    const rightArmMesh = buildSteppedMicroVoxelBoxMesh(0.15, 0.52, 0.15, tunicHex);
    rightArmMesh.position.set(0.32, 0.96, 0);

    const heldToolMesh = buildSteppedMicroVoxelBoxMesh(0.1, 0.44, 0.1, trimHex);
    heldToolMesh.position.set(0, -0.24, 0.16);
    rightArmMesh.add(heldToolMesh);

    const leftLegMesh = buildSteppedMicroVoxelBoxMesh(0.17, 0.62, 0.18, bootHex);
    leftLegMesh.position.set(-0.13, 0.34, 0);

    const rightLegMesh = buildSteppedMicroVoxelBoxMesh(0.17, 0.62, 0.18, bootHex);
    rightLegMesh.position.set(0.13, 0.34, 0);

    // Stepped micro-voxel overhead nameplate plaque + brass border bar (zero smooth primitives)
    const nameplateGroup = new THREE.Group();
    nameplateGroup.position.set(0, 2.02, 0);
    const plaqueBacking = buildSteppedMicroVoxelBoxMesh(0.92, 0.18, 0.04, '#1b140e');
    const plaqueCrestPip = buildSteppedMicroVoxelBoxMesh(0.12, 0.12, 0.06, trimHex);
    plaqueCrestPip.position.set(-0.36, 0, 0.02);
    nameplateGroup.add(plaqueBacking, plaqueCrestPip);

    rootGroup.add(
      torsoMesh,
      headMesh,
      cloakMesh,
      backInstrumentMesh,
      leftArmMesh,
      rightArmMesh,
      leftLegMesh,
      rightLegMesh,
      nameplateGroup
    );
    this.sceneRoot.add(rootGroup);

    const track = {
      peerId,
      displayNameZh: appearance?.displayNameZh || peerId,
      rootGroup,
      parts: {
        torsoMesh,
        headMesh,
        hairCapMesh,
        leftEyePip,
        rightEyePip,
        cloakMesh,
        backInstrumentMesh,
        leftArmMesh,
        rightArmMesh,
        heldToolMesh,
        leftLegMesh,
        rightLegMesh,
        nameplateGroup,
        plaqueCrestPip
      },
      snapshotBuffer: [],
      currentPose: {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        yawRad: 0,
        pitchRad: 0,
        actionId: 'idle_breathe',
        heldToolId: '',
        isExtrapolating: false
      },
      animPhase: 0
    };
    this.remoteAvatars.set(peerId, track);
    if (appearance) this.applyPeerAppearance3D(peerId, appearance);
    return track;
  }

  applyPeerAppearance3D(peerId, appearance = {}) {
    if (!peerId || peerId === this.localPeerId) return null;
    const track = this.remoteAvatars.get(peerId) || this._ensureRemoteAvatarRig(peerId, null);
    if (appearance.displayNameZh) {
      track.displayNameZh = String(appearance.displayNameZh);
    }
    const fm = appearance.faceMorphSpec || appearance.faceSculpt;
    if (fm) {
      track.parts.headMesh.material.color.set(sanitizeHexColor(fm.skinToneHex, '#e8bfa2'));
      if (track.parts.hairCapMesh && fm.hairColorHex) {
        track.parts.hairCapMesh.material.color.set(sanitizeHexColor(fm.hairColorHex, '#3b281e'));
      }
      if (track.parts.leftEyePip && fm.eyeColorHex) {
        const cleanEye = sanitizeHexColor(fm.eyeColorHex, '#2e6f95');
        track.parts.leftEyePip.material.color.set(cleanEye);
        track.parts.rightEyePip.material.color.set(cleanEye);
      }
      const jawScale = clampNum(0.88 + safeFinite(fm.jawWidth, 0.5) * 0.24, 0.85, 1.18);
      track.parts.headMesh.scale.set(jawScale, 1.0, 1.0);
      const heightScale = clampNum(safeFinite(fm.heightScale, 1.0), 0.82, 1.18);
      const buildWidth =
        fm.physiqueBuild === 'stout'
          ? 1.14
          : fm.physiqueBuild === 'athletic'
            ? 1.06
            : fm.physiqueBuild === 'slender'
              ? 0.92
              : 1.0;
      track.rootGroup.scale.set(buildWidth, heightScale, buildWidth);
    }
    if (track.parts.backInstrumentMesh && appearance.backSlungInstrumentId !== undefined) {
      track.parts.backInstrumentMesh.visible = Boolean(appearance.backSlungInstrumentId);
    }
    const slots = appearance.fashionSlots || {};
    if (slots.chest_tunic) {
      track.parts.torsoMesh.material.color.set(
        sanitizeHexColor(slots.chest_tunic.primaryDyeHex, '#5c3a21')
      );
      track.parts.leftArmMesh.material.color.set(
        sanitizeHexColor(slots.chest_tunic.primaryDyeHex, '#5c3a21')
      );
      track.parts.rightArmMesh.material.color.set(
        sanitizeHexColor(slots.chest_tunic.primaryDyeHex, '#5c3a21')
      );
      track.parts.plaqueCrestPip.material.color.set(
        sanitizeHexColor(slots.chest_tunic.secondaryDyeHex, '#d4a454')
      );
    }
    if (slots.cloak_cape) {
      track.parts.cloakMesh.material.color.set(
        sanitizeHexColor(slots.cloak_cape.primaryDyeHex, '#7c2d12')
      );
    }
    if (slots.boots) {
      track.parts.leftLegMesh.material.color.set(
        sanitizeHexColor(slots.boots.primaryDyeHex, '#2b1d12')
      );
      track.parts.rightLegMesh.material.color.set(
        sanitizeHexColor(slots.boots.primaryDyeHex, '#2b1d12')
      );
    }
    return track;
  }

  ingestAuthoritativePose(posePacket = {}) {
    const peerId = String(posePacket.peerId || '').trim();
    if (!peerId || peerId === this.localPeerId) return false;
    const tf = posePacket.transform || posePacket;
    const track = this._ensureRemoteAvatarRig(peerId, posePacket.appearance || null);

    const ts = safeFinite(posePacket.timestampMs, Date.now());
    const snap = {
      timestampMs: ts,
      x: safeFinite(tf.x, 0),
      y: safeFinite(tf.y, 0),
      z: safeFinite(tf.z, 0),
      vx: safeFinite(tf.vx, 0),
      vy: safeFinite(tf.vy, 0),
      vz: safeFinite(tf.vz, 0),
      yawRad: safeFinite(tf.yawRad, 0),
      pitchRad: safeFinite(tf.pitchRad, 0),
      actionId: VALID_AVATAR_ACTION_SET.has(tf.actionId) ? tf.actionId : 'idle_breathe',
      heldToolId: String(tf.heldToolId || '')
    };

    const buf = track.snapshotBuffer;
    if (buf.length > 0 && snap.timestampMs <= buf[buf.length - 1].timestampMs) {
      // Ensure strictly monotonic snapshot timestamps in jitter buffer
      snap.timestampMs = buf[buf.length - 1].timestampMs + 1;
    }
    buf.push(snap);
    if (buf.length > this.maxBufferSnapshots) {
      buf.splice(0, buf.length - this.maxBufferSnapshots);
    }
    return true;
  }

  /**
   * 评估 100ms 抖动缓冲后的三次 Hermite 样条插值 + 最短弧度朝向 + 断包阻尼外推保护
   */
  sampleInterpolatedPose(peerId, renderClockMs = Date.now()) {
    const track = this.remoteAvatars.get(peerId);
    if (!track || track.snapshotBuffer.length === 0) return null;

    const buf = track.snapshotBuffer;
    const targetTimeMs = safeFinite(renderClockMs, Date.now()) - this.interpolationDelayMs;

    // Case 1: Target render time precedes earliest snapshot -> clamp to earliest snapshot
    if (buf.length === 1 || targetTimeMs <= buf[0].timestampMs) {
      const s0 = buf[0];
      return {
        x: s0.x,
        y: s0.y,
        z: s0.z,
        vx: s0.vx,
        vy: s0.vy,
        vz: s0.vz,
        yawRad: s0.yawRad,
        pitchRad: s0.pitchRad,
        actionId: s0.actionId,
        heldToolId: s0.heldToolId,
        isExtrapolating: false
      };
    }

    // Case 2: Target render time sits between two jitter-buffered snapshots -> Cubic Hermite Interpolation
    const lastSnap = buf[buf.length - 1];
    if (targetTimeMs <= lastSnap.timestampMs) {
      let idx = 0;
      for (let i = 0; i < buf.length - 1; i++) {
        if (targetTimeMs >= buf[i].timestampMs && targetTimeMs <= buf[i + 1].timestampMs) {
          idx = i;
          break;
        }
      }
      const s0 = buf[idx];
      const s1 = buf[idx + 1];
      const spanMs = Math.max(1, s1.timestampMs - s0.timestampMs);
      const dtSec = spanMs / 1000;
      const u = clampNum((targetTimeMs - s0.timestampMs) / spanMs, 0, 1);
      const u2 = u * u;
      const u3 = u2 * u;

      const h00 = 2 * u3 - 3 * u2 + 1;
      const h10 = u3 - 2 * u2 + u;
      const h01 = -2 * u3 + 3 * u2;
      const h11 = u3 - u2;

      const x = h00 * s0.x + h10 * dtSec * s0.vx + h01 * s1.x + h11 * dtSec * s1.vx;
      const y = h00 * s0.y + h10 * dtSec * s0.vy + h01 * s1.y + h11 * dtSec * s1.vy;
      const z = h00 * s0.z + h10 * dtSec * s0.vz + h01 * s1.z + h11 * dtSec * s1.vz;

      return {
        x: safeFinite(x, s1.x),
        y: safeFinite(y, s1.y),
        z: safeFinite(z, s1.z),
        vx: safeFinite(s0.vx + (s1.vx - s0.vx) * u, 0),
        vy: safeFinite(s0.vy + (s1.vy - s0.vy) * u, 0),
        vz: safeFinite(s0.vz + (s1.vz - s0.vz) * u, 0),
        yawRad: lerpAngleShortestArc(s0.yawRad, s1.yawRad, u),
        pitchRad: s0.pitchRad + (s1.pitchRad - s0.pitchRad) * u,
        actionId: u < 0.5 ? s0.actionId : s1.actionId,
        heldToolId: u < 0.5 ? s0.heldToolId : s1.heldToolId,
        isExtrapolating: false
      };
    }

    // Case 3: Packet loss / delayed packet -> Dead-Reckoning Damped Extrapolation Protection
    const overMs = Math.min(this.maxExtrapolationMs, Math.max(0, targetTimeMs - lastSnap.timestampMs));
    const tauSec = overMs / 1000;
    const dampingRate = 4.5;
    // Integral of exp(-k * t) from 0 to tau = (1 - exp(-k * tau)) / k
    const effStepSec = (1 - Math.exp(-dampingRate * tauSec)) / dampingRate;
    const velDecay = Math.exp(-dampingRate * tauSec);

    return {
      x: safeFinite(lastSnap.x + lastSnap.vx * effStepSec, lastSnap.x),
      y: safeFinite(lastSnap.y + lastSnap.vy * effStepSec, lastSnap.y),
      z: safeFinite(lastSnap.z + lastSnap.vz * effStepSec, lastSnap.z),
      vx: safeFinite(lastSnap.vx * velDecay, 0),
      vy: safeFinite(lastSnap.vy * velDecay, 0),
      vz: safeFinite(lastSnap.vz * velDecay, 0),
      yawRad: lastSnap.yawRad,
      pitchRad: lastSnap.pitchRad,
      actionId: velDecay < 0.25 ? 'idle_breathe' : lastSnap.actionId,
      heldToolId: lastSnap.heldToolId,
      isExtrapolating: true
    };
  }

  updateFrame(dtSec = 1 / 60, renderClockMs = Date.now(), cameraQuaternion = null) {
    const dt = clampNum(dtSec, 0.0001, 0.2);
    const updatedPoses = {};

    for (const [peerId, track] of this.remoteAvatars.entries()) {
      const pose = this.sampleInterpolatedPose(peerId, renderClockMs);
      if (!pose) continue;
      track.currentPose = pose;
      track.rootGroup.position.set(pose.x, pose.y, pose.z);
      track.rootGroup.rotation.y = pose.yawRad;

      const speedHoriz = Math.hypot(pose.vx, pose.vz);
      track.animPhase += dt * (4.0 + speedHoriz * 2.2);

      const legSwing = speedHoriz > 0.12 ? Math.sin(track.animPhase) * 0.55 : 0;
      track.parts.leftLegMesh.rotation.x = legSwing;
      track.parts.rightLegMesh.rotation.x = -legSwing;
      track.parts.leftArmMesh.rotation.x = -legSwing * 0.75;

      // Procedural micro-voxel action articulation for waving, smithing, lute playing, steering, etc.
      if (pose.actionId === 'wave_greet') {
        track.parts.rightArmMesh.rotation.z = 2.35 + Math.sin(track.animPhase * 2.0) * 0.35;
        track.parts.rightArmMesh.rotation.x = 0;
      } else if (pose.actionId === 'hammer_anvil' || pose.actionId === 'chop_wood') {
        track.parts.rightArmMesh.rotation.z = 0;
        track.parts.rightArmMesh.rotation.x = -0.9 + Math.sin(track.animPhase * 2.4) * 0.85;
      } else if (pose.actionId === 'strum_lute' || pose.actionId === 'play_flute') {
        track.parts.rightArmMesh.rotation.z = -0.35;
        track.parts.rightArmMesh.rotation.x = -0.75 + Math.sin(track.animPhase * 3.1) * 0.22;
      } else if (pose.actionId === 'bow_spruce_violin') {
        track.parts.leftArmMesh.rotation.x = -1.05;
        track.parts.rightArmMesh.rotation.z = -0.45 + Math.sin(track.animPhase * 3.4) * 0.28;
        track.parts.rightArmMesh.rotation.x = -0.92;
      } else if (pose.actionId === 'seated_table_dining_toast') {
        track.parts.leftLegMesh.rotation.x = -1.35;
        track.parts.rightLegMesh.rotation.x = -1.35;
        track.parts.rightArmMesh.rotation.z = 0.18;
        track.parts.rightArmMesh.rotation.x = -1.95 + Math.sin(track.animPhase * 2.2) * 0.1;
      } else if (pose.actionId === 'seated_table_dining_eat' || pose.actionId === 'sit_chair') {
        track.parts.leftLegMesh.rotation.x = -1.35;
        track.parts.rightLegMesh.rotation.x = -1.35;
        track.parts.rightArmMesh.rotation.x = -0.65 + Math.sin(track.animPhase * 1.8) * 0.18;
      } else if (pose.actionId === 'crow_nest_lookout') {
        track.parts.rightArmMesh.rotation.z = 0.42;
        track.parts.rightArmMesh.rotation.x = -2.1;
      } else {
        track.parts.rightArmMesh.rotation.z = 0;
        track.parts.rightArmMesh.rotation.x = legSwing * 0.75;
      }

      track.parts.heldToolMesh.visible = Boolean(pose.heldToolId || pose.actionId !== 'idle_breathe');
      if (cameraQuaternion) {
        track.parts.nameplateGroup.quaternion.copy(cameraQuaternion);
      }

      updatedPoses[peerId] = pose;
    }

    return updatedPoses;
  }

  removeRemotePeer(peerId) {
    const track = this.remoteAvatars.get(peerId);
    if (!track) return false;
    this.sceneRoot.remove(track.rootGroup);
    this.remoteAvatars.delete(peerId);
    return true;
  }
}

export function createCoopMultiplayerSession(options = {}) {
  const roomId = String(options.roomId || 'CINDER-01').trim();
  const localPeerId = String(options.localPeerId || `peer_${Math.random().toString(36).slice(2, 8)}`).trim();
  const mode = String(options.transportMode || 'broadcast_local').toLowerCase();

  let transport = options.transport || null;
  if (!transport) {
    if (mode === 'websocket') {
      transport = new WebSocketRelayTransportAdapter({ ...options, roomId, localPeerId });
    } else if (mode === 'webrtc') {
      transport = new WebRTCPeerMeshTransportAdapter({ ...options, roomId, localPeerId });
    } else if (mode === 'memory' || mode === 'loopback') {
      transport = new InMemoryLoopbackTransportAdapter({ ...options, roomId, localPeerId });
    } else {
      transport = new BroadcastChannelLocalCoopTransportAdapter({ ...options, roomId, localPeerId });
    }
  }

  const session = new AuthoritativeRoomSession({
    ...options,
    roomId,
    localPeerId,
    transport
  });
  const replicator3D = new RemotePeerAvatarReplicator3D({
    localPeerId,
    sceneRoot: options.sceneRoot,
    interpolationDelayMs: options.interpolationDelayMs ?? 100
  });
  session.attachAvatarReplicator3D(replicator3D);

  return {
    get state() {
      return session.state;
    },
    get phase() {
      return session.phase;
    },
    get role() {
      return session.role;
    },
    get roomId() {
      return session.roomId;
    },
    session,
    transport,
    replicator3D,
    getPeers: () => session.getPeers(),
    attachAvatarReplicator3D: (rep) => session.attachAvatarReplicator3D(rep),
    onCommit: (fn) => session.onCommit(fn),
    onReject: (fn) => session.onReject(fn),
    startSession: (joinOpts) => session.startSession(joinOpts),
    stopSession: () => session.stopSession(),
    submitCommand: (typeOrObj, payload, opts) => session.submitCommand(typeOrObj, payload, opts),
    stepAuthoritativeSimulation: (dt, opts) => session.stepAuthoritativeSimulation(dt, opts),
    dispose: () => session.dispose()
  };
}

export default {
  NETCODE_PROTOCOL_VERSION,
  MAX_COOP_PARTY_PEERS,
  NETCODE_CHANNELS,
  NETCODE_MESSAGE_KINDS,
  NETCODE_COMMAND_TYPES,
  PEER_APPEARANCE_AND_FASHION_SYNC_V19,
  MULTI_CREW_VESSEL_HELM_SAIL_SYNC,
  SHARED_TABLETOP_DINING_SYNC,
  CANONICAL_30_AVATAR_ACTIONS,
  CANONICAL_V19_COOP_EXTRA_ACTIONS,
  CANONICAL_7_FASHION_SLOTS,
  CANONICAL_17_PLAYABLE_RACES_V19,
  CANONICAL_20_HAIRSTYLES_V19,
  CANONICAL_36_NATURAL_DYE_PALETTE_V19,
  CANONICAL_ENSEMBLE_INSTRUMENTS_V19,
  CANONICAL_24_3D_TABLEWARE_DISHES_V19,
  PROTECTED_FRIENDLY_CRITTER_ARCHETYPES_V19,
  VESSEL_CREW_MOUNT_OFFSETS_V19,
  encodePeerAppearanceAndFashionSyncV19,
  decodePeerAppearanceAndFashionSyncV19,
  measureEncodedAppearancePacketBytes,
  BardicEnsembleJitterBuffer,
  arbitrateTacticalCombatTurnAction,
  resyncReconnectingPeerSnapshot,
  buildSharedDiningTable3DPlatters,
  DeterministicCommandEnvelope,
  MultiplayerTransportAdapterBase,
  WebSocketRelayTransportAdapter,
  WebRTCPeerMeshTransportAdapter,
  BroadcastChannelLocalCoopTransportAdapter,
  InMemoryRoomHub,
  InMemoryLoopbackTransportAdapter,
  AuthoritativeRoomSession,
  RemotePeerAvatarReplicator3D,
  createCoopMultiplayerSession,
  CONNECTION_STATES,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
  TransportLayer,
  HostAuthoritativeSession,
  ClientReplicator3D,
  createMultiplayerRuntime
};
