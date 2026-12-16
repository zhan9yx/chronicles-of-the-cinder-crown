import { Matrix4, Vector3 } from 'three';
import { extractRigidBoneMatrix4, validateAttachmentMatrix } from '../../physics/RigAttachmentResolver.js';

const tuple = (v,n) => (Array.isArray(v) || ArrayBuffer.isView(v)) &&
  v.length === n && Array.from(v).every(Number.isFinite);

export function isSaddleAnchor(seat) {
  if (seat?.id !== 'seat' || typeof seat.bone !== 'string' || !seat.bone.trim() ||
      seat.bone === 'root' || ![seat.at,seat.up,seat.forward].every(v => tuple(v,3))) return false;
  const up = new Vector3(...seat.up), forward = new Vector3(...seat.forward);
  return Math.abs(up.length()-1) < 1e-5 && Math.abs(forward.length()-1) < 1e-5 &&
    Math.abs(up.dot(forward)) < 1e-5;
}

// Keep the surface point on the scaled animal. The rider inherits rotation and
// translation only, so a broad or tall back never stretches the rider's body.
export function resolveRiderFrame({seat,boneWorld,pelvisLocal} = {}) {
  if (!isSaddleAnchor(seat)) return {ok:false,reason:'missing_saddle'};
  const source = boneWorld && Object.hasOwn(boneWorld,seat.bone) ? boneWorld[seat.bone] : boneWorld;
  const bone = source?.elements ?? source;
  if (!tuple(bone,16) || bone[3] || bone[7] || bone[11] || bone[15] !== 1)
    return {ok:false,reason:'missing_bone'};
  const pelvis = tuple(pelvisLocal,3) ? new Matrix4().makeTranslation(...pelvisLocal) :
    tuple(pelvisLocal,16) ? new Matrix4().fromArray(pelvisLocal) : null;
  if (!pelvis || !validateAttachmentMatrix(pelvis).ok || Math.abs(pelvis.determinant()-1) > 1e-5)
    return {ok:false,reason:'invalid_pelvis'};
  const up = new Vector3(...seat.up).normalize(), forward = new Vector3(...seat.forward);
  const right = new Vector3().crossVectors(up,forward).normalize();
  const local = new Matrix4().makeBasis(right,up,forward.crossVectors(right,up)).setPosition(...seat.at);
  const affine = new Matrix4().fromArray(bone);
  if (!(affine.determinant() > 0)) return {ok:false,reason:'invalid_bone'};
  try {
    const point = new Vector3(...seat.at).applyMatrix4(affine);
    const frame = extractRigidBoneMatrix4(affine).multiply(local).setPosition(point).multiply(pelvis.invert());
    if (validateAttachmentMatrix(frame).ok) return {ok:true,world:frame.toArray()};
  } catch { /* A singular live pose cannot define a rider orientation. */ }
  return {ok:false,reason:'invalid_bone'};
}
