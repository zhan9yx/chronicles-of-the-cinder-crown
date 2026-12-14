/**
 * @file src/ui/adapters/NetworkStateViewAdapter.js
 * WP-04-06 Honest Multiplayer ConnectionState & Verified Peer View Adapter (contractVersion = 1).
 *
 * Consumes authoritative `ConnectionState` (`src/contracts/Multiplayer.d.ts`) and
 * verified `PeerIdentity[]` from `NetworkRuntime` / `MultiplayerSession`, strictly
 * forbidding UI panels from prematurely declaring "已连接 / 4人在线", fabricating
 * 4 fake preset teammates, or synthesizing fake local response bundles prior to a
 * completed signaling + handshake cycle.
 */

const EMOJI_CLEAN_RE =
  /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu;

/**
 * Frozen `Multiplayer.d.ts` `ConnectionState` values.
 */
export const CANONICAL_CONNECTION_STATES = Object.freeze([
  'DISCONNECTED',
  'CONNECTING',
  'HANDSHAKING',
  'SYNCING',
  'CONNECTED',
  'RECONNECTING',
  'FAILED',
]);

const STATE_NORMALIZATION_TABLE = Object.freeze({
  DISCONNECTED: { canonicalState: 'DISCONNECTED', viewState: 'disconnected' },
  IDLE: { canonicalState: 'DISCONNECTED', viewState: 'disconnected' },
  CLOSED: { canonicalState: 'DISCONNECTED', viewState: 'disconnected' },
  OFFLINE: { canonicalState: 'DISCONNECTED', viewState: 'disconnected' },
  SIGNALING: { canonicalState: 'CONNECTING', viewState: 'signaling' },
  SIGNALLING: { canonicalState: 'CONNECTING', viewState: 'signaling' },
  CONNECTING: { canonicalState: 'CONNECTING', viewState: 'connecting' },
  DIALING: { canonicalState: 'CONNECTING', viewState: 'connecting' },
  OPENING: { canonicalState: 'CONNECTING', viewState: 'connecting' },
  HANDSHAKING: { canonicalState: 'HANDSHAKING', viewState: 'handshaking' },
  VERIFYING: { canonicalState: 'HANDSHAKING', viewState: 'handshaking' },
  SYNCING: { canonicalState: 'SYNCING', viewState: 'handshaking' },
  CONNECTED: { canonicalState: 'CONNECTED', viewState: 'connected' },
  READY: { canonicalState: 'CONNECTED', viewState: 'connected' },
  RECONNECTING: { canonicalState: 'RECONNECTING', viewState: 'reconnecting' },
  FAILED: { canonicalState: 'FAILED', viewState: 'error' },
  ERROR: { canonicalState: 'FAILED', viewState: 'error' },
  TIMED_OUT: { canonicalState: 'FAILED', viewState: 'error' },
});

const STATUS_COPY_BY_VIEW_STATE = Object.freeze({
  disconnected: {
    badgeZh: '未连接',
    detailZh: '当前未连接任何联机房间，请创建房间或输入房号发起握手。',
  },
  signaling: {
    badgeZh: '等待信令握手...',
    detailZh: '已向信令通道发出房间请求，正在等待远端节点握手应答。',
  },
  connecting: {
    badgeZh: '连接中...',
    detailZh: '正在建立对等传输链路，尚未完成身份与协议校验。',
  },
  handshaking: {
    badgeZh: '协议握手中...',
    detailZh: '正在核验协议版本、房间令牌与权威状态快照。',
  },
  connected: {
    badgeZh: '已连接',
    detailZh: '已完成权威握手校验，同行通道同步正常。',
  },
  reconnecting: {
    badgeZh: '断线重连中...',
    detailZh: '联机通道短暂中断，正在尝试恢复会话连接。',
  },
  error: {
    badgeZh: '连接失败',
    detailZh: '联机信令或握手校验失败，请检查传输通道与房号。',
  },
});

function cleanText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(EMOJI_CLEAN_RE, '')
    .replace(/\s+·\s+/g, '·')
    .trim();
}

/**
 * Extract raw state string from runtime / session / view data without EVER using `|| true`.
 */
function extractRawConnectionState(raw = {}) {
  if (!raw || typeof raw !== 'object') {
    return { token: 'DISCONNECTED', explicitStateProvided: false };
  }

  const runtime = raw.networkRuntime || raw.runtime || null;
  const session = raw.coopSession || raw.session || null;

  const candidates = [
    raw.connectionState,
    raw.networkState,
    raw.state,
    typeof runtime?.getConnectionState === 'function' ? runtime.getConnectionState() : undefined,
    runtime?.connectionState,
    runtime?.state,
    typeof session?.getConnectionState === 'function' ? session.getConnectionState() : undefined,
    session?.connectionState,
  ];

  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) {
      return { token: val.trim().toUpperCase(), explicitStateProvided: true };
    }
  }

  if (raw.error || raw.errorMessage || raw.failureReason) {
    return { token: 'FAILED', explicitStateProvided: true };
  }

  // Only treat explicit boolean `connected: true` as connected when accompanied by handshake proof or verified peers
  if (raw.connected === true && raw.pendingHandshake !== true) {
    return { token: 'CONNECTED', explicitStateProvided: false };
  }

  return { token: 'DISCONNECTED', explicitStateProvided: false };
}

/**
 * Filter and normalize ONLY real verified `PeerIdentity` / `PeerSummary` entries.
 * Never fabricates default preset teammates or fake ping numbers.
 */
export function extractVerifiedPeers(raw = {}, options = {}) {
  if (!raw || typeof raw !== 'object') return [];
  const maxPeers = Math.max(1, Math.trunc(Number(options.maxPeers ?? 4) || 4));
  const runtime = raw.networkRuntime || raw.runtime || null;
  const session = raw.coopSession || raw.session || null;

  let rawPeers = null;
  if (Array.isArray(raw.verifiedPeers)) {
    rawPeers = raw.verifiedPeers;
  } else if (Array.isArray(raw.peers)) {
    rawPeers = raw.peers;
  } else if (typeof runtime?.getVerifiedPeers === 'function') {
    rawPeers = runtime.getVerifiedPeers();
  } else if (typeof runtime?.getPeers === 'function') {
    rawPeers = runtime.getPeers();
  } else if (Array.isArray(runtime?.peers)) {
    rawPeers = runtime.peers;
  } else if (typeof session?.getVerifiedPeers === 'function') {
    rawPeers = session.getVerifiedPeers();
  } else if (Array.isArray(session?.verifiedPeers)) {
    rawPeers = session.verifiedPeers;
  }

  if (!Array.isArray(rawPeers) || rawPeers.length === 0) {
    return [];
  }

  const seenIds = new Set();
  const verified = [];

  for (const p of rawPeers) {
    if (!p || typeof p !== 'object') continue;
    if (p.isPresetPlaceholder === true || p.isFakePreset === true || p.syntheticDemo === true) {
      continue;
    }
    if (p.connected === false || p.verified === false) {
      continue;
    }
    const peerId = cleanText(p.peerId || p.id);
    if (!peerId || seenIds.has(peerId)) continue;

    const displayName = cleanText(p.displayName || p.nameZh || p.displayNameZh || p.name);
    if (!displayName) continue;

    seenIds.add(peerId);
    const rawLatency = p.latencyMs ?? p.pingMs;
    const hasMeasuredLatency =
      rawLatency !== undefined && rawLatency !== null && Number.isFinite(Number(rawLatency)) && Number(rawLatency) >= 0;
    const latencyMs = hasMeasuredLatency ? Math.round(Number(rawLatency)) : null;

    verified.push(
      Object.freeze({
        peerId,
        displayName,
        nameZh: displayName,
        actorId: cleanText(p.actorId || peerId),
        role: p.role === 'host' ? 'host' : 'client',
        synergyRoleId: cleanText(p.roleId || p.synergyRoleId || 'captain_helm'),
        appearanceHash: cleanText(p.appearanceHash || ''),
        equipmentRevision: Math.max(0, Math.trunc(Number(p.equipmentRevision ?? 0) || 0)),
        connected: true,
        latencyMs,
        pingLabelZh: latencyMs !== null ? `${latencyMs} ms` : '-- ms',
        dyeLabelZh: cleanText(p.dyeLabelZh || p.fashionDyeZh || p.appearance?.primaryDyeNameZh || '原色行装'),
        dyeHex: /^#[0-9a-f]{3,8}$/i.test(String(p.dyeHex || '')) ? String(p.dyeHex) : '#6b7280',
        instrumentId: cleanText(p.instrumentId || 'oak_lute'),
        summaryZh: cleanText(p.summaryZh || p.cardTextZh || ''),
      })
    );

    if (verified.length >= maxPeers) break;
  }

  return verified;
}

/**
 * Project raw multiplayer runtime / lobby input into an honest `NetworkStateView`.
 *
 * Invariant:
 * - Before handshake completes (`canonicalState === 'CONNECTED'`) AND at least one
 *   verified peer (or explicit `handshakeVerified === true`) is present, `isConnected`
 *   is ALWAYS `false`, `onlineCount` is `0`, and `peers` is `[]` (unless verified
 *   peers exist during syncing/reconnecting).
 *
 * @param {Record<string, any>} [raw={}]
 * @param {{ maxPeers?: number, requireVerifiedPeerForConnected?: boolean }} [options={}]
 */
export function toNetworkStateView(raw = {}, options = {}) {
  const maxPeers = Math.max(1, Math.trunc(Number(options.maxPeers ?? 4) || 4));
  const requireVerifiedPeer = options.requireVerifiedPeerForConnected !== false;

  const { token } = extractRawConnectionState(raw);
  const mapped = STATE_NORMALIZATION_TABLE[token] || STATE_NORMALIZATION_TABLE.DISCONNECTED;
  let canonicalState = mapped.canonicalState;
  let viewState = mapped.viewState;

  const rawVerifiedPeers = extractVerifiedPeers(raw, { maxPeers });

  // Prevent fake "CONNECTED" when no handshake / verified peer actually exists
  if (canonicalState === 'CONNECTED') {
    if (raw?.pendingHandshake === true || raw?.handshakeVerified === false) {
      canonicalState = 'HANDSHAKING';
      viewState = 'handshaking';
    } else if (requireVerifiedPeer && rawVerifiedPeers.length === 0 && raw?.handshakeVerified !== true) {
      canonicalState = 'HANDSHAKING';
      viewState = 'handshaking';
    }
  }

  const isConnected = canonicalState === 'CONNECTED';
  // Only show verified peers when connected (or reconnecting/syncing an active room), never fake presets
  const peers = Object.freeze(
    isConnected || canonicalState === 'RECONNECTING' || canonicalState === 'SYNCING'
      ? rawVerifiedPeers
      : []
  );

  const errorReasonZh = cleanText(
    raw?.errorReasonZh || raw?.errorMessage || raw?.failureReason || raw?.error || ''
  );
  const baseCopy = STATUS_COPY_BY_VIEW_STATE[viewState] || STATUS_COPY_BY_VIEW_STATE.disconnected;
  const statusBadgeZh = baseCopy.badgeZh;
  const statusDetailZh =
    viewState === 'error' && errorReasonZh
      ? errorReasonZh
      : cleanText(raw?.statusDetailZh || '') || baseCopy.detailZh;

  const roomCode = cleanText(
    raw?.roomCode ||
      raw?.roomId ||
      raw?.networkRuntime?.roomId ||
      raw?.coopSession?.roomId ||
      ''
  )
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);

  return Object.freeze({
    canonicalState,
    connectionState: canonicalState,
    viewState,
    connected: isConnected,
    isConnected,
    isExperimental: true,
    roomCode: roomCode || '--',
    hasActiveRoom: Boolean(isConnected && roomCode),
    peers,
    onlineCount: isConnected ? peers.length : 0,
    maxPeers,
    statusBadgeZh,
    statusDetailZh,
    errorReasonZh: viewState === 'error' ? errorReasonZh || baseCopy.detailZh : null,
    canStartCoopAction: Boolean(isConnected && peers.length >= 1),
  });
}
