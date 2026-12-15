/**
 * Copy the caller's adjudicated frame. A null session is the shell between
 * campaigns. Neither dtSec nor simMs is derived, clamped or accumulated here.
 */
export function worldFrameInputs(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot))
    return {ok:false, reason:'invalid_snapshot'};

  const {sessionId, frameId, dtSec, simMs, authority, paused, underground, inTitle} = snapshot;
  if (sessionId !== null && (typeof sessionId !== 'string' || !sessionId || sessionId.trim() !== sessionId))
    return {ok:false, reason:'invalid_session_id'};
  if (!Number.isSafeInteger(frameId) || frameId < 0)
    return {ok:false, reason:'invalid_frame_id'};
  if (!Number.isFinite(dtSec) || dtSec < 0)
    return {ok:false, reason:'invalid_dt_sec'};
  if (!Number.isFinite(simMs) || simMs < 0)
    return {ok:false, reason:'invalid_sim_ms'};
  if (!['solo', 'host', 'guest'].includes(authority))
    return {ok:false, reason:'invalid_authority'};
  if (typeof paused !== 'boolean' || typeof underground !== 'boolean' || typeof inTitle !== 'boolean')
    return {ok:false, reason:'invalid_frame_flags'};

  return Object.freeze({sessionId, frameId, dtSec, simMs, authority, paused, underground, inTitle});
}
