import { isSaddleAnchor } from './RiderFrame.js';

const id = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const deny = reason => ({ok:false,reason});

// All facts come from the host. Neither a visual family nor a socket can grant a ride.
export function checkRide({actorId,mountId,policy,bond,seat,loadKg,occupied,exitClear} = {}) {
  if (!id(actorId) || !id(mountId) || actorId === mountId) return deny('invalid_identity');
  if (policy?.allowed !== true || typeof policy.requiresBond !== 'boolean' ||
      !Number.isFinite(policy.maxKg) || policy.maxKg <= 0) return deny('not_rideable');
  if (policy.requiresBond && (bond?.ownerId !== actorId || bond.trusted !== true))
    return deny('untrusted_rider');
  if (!isSaddleAnchor(seat)) return deny('missing_saddle');
  if (!Number.isFinite(loadKg) || loadKg < 0 || loadKg > policy.maxKg) return deny('invalid_load');
  if (occupied !== false) return deny('occupied');
  if (exitClear !== true) return deny('unsafe_exit');
  return {ok:true,actorId,mountId};
}
