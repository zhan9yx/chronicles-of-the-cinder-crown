import { MathUtils, Quaternion } from 'three';
import { actionKey, actionNames } from '../core/creature_motion/CreatureActions.js';
import { commitJoint, jointLimits } from '../core/creature_motion/JointConstraints.js';

// Unsupported anatomy has an explicit humanoid substitute. The host still owns capability checks.
const mappings = {
  attack:'slash_r', special:'cast', dive:'crouch', surface:'raise_arms', bank:'dodge',
  takeoff:'raise_arms', fly_flap:'raise_arms', fly_glide:'guard', land:'crouch',
  attack_bite:'jab', attack_claw_l:'slash_l', attack_claw_r:'slash_r',
  attack_tail_sweep:'sweep', attack_charge:'lunge', attack_pounce:'leap',
  attack_wing_gust:'push', attack_breath:'cast', attack_stomp:'stomp', attack_breach_slam:'slam',
  graze:'crouch', roar:'raise_arms', defense:'guard', block:'guard', flinch:'hit_flinch',
  spellcast:'cast', raiseArms:'raise_arms',
};
export const AVATAR_ACTIONS = Object.freeze(Object.fromEntries([
  ...Object.keys(actionNames), 'guard','parry','dodge','cast','crouch','turn','raise_arms',
  'defense','block','flinch','spellcast','raiseArms',
].map(key => [key,mappings[key] ?? key])));

const limits = new Map();
const identity = new Quaternion();
const sides = ['L','R'];
const {sin,PI} = Math;
const {clamp,smoothstep} = MathUtils;

function limitFor(id) {
  if (!limits.has(id)) {
    const role = id.split('.')[0];
    const range = role === 'upperArm' ? [-2.95,1.2] : role === 'forearm' ? [-2.26,0] :
      role === 'shin' ? [0,2.09] : null;
    limits.set(id,jointLimits(role,id === 'pelvis',range ? {rx:range} : {}));
  }
  return limits.get(id);
}

export function sampleAvatarPose(avatar, {
  clip = 'idle', elapsedMs = 0, speed, aimYaw = 0, aimPitch = 0,
} = {}) {
  const key = actionKey(clip);
  if (!Object.hasOwn(AVATAR_ACTIONS,key)) throw new RangeError('Unknown avatar action');
  const motion = AVATAR_ACTIONS[key];
  const {bones:b, root, bindPose} = avatar;
  const t = Math.max(0,elapsedMs/1000);
  const running = motion === 'run', reverse = motion === 'backstep';
  const walking = running || reverse || motion === 'walk' || motion === 'prowl';
  const pace = speed ?? (running ? 4.8 : walking ? 1.6 : 0);
  if (![t,pace,aimYaw,aimPitch].every(Number.isFinite)) throw new TypeError('Invalid pose');
  for (const [id,node] of b) {
    if (id === 'root') continue;
    node.position.copy(bindPose[id].position);
    node.quaternion.copy(bindPose[id].quaternion);
  }
  const beat = (reverse ? -1 : 1)*t*(running ? 11 : 7);
  const stride = walking ? sin(beat)*clamp(pace*0.18,0,0.78) : 0;
  const load = smoothstep(t,0,0.32)*(1-smoothstep(t,0.32,0.5));
  const strike = smoothstep(t,0.32,0.5)*(1-smoothstep(t,0.5,1.04));
  const pulse = load+strike;
  const crouch = motion === 'crouch' ? 1 : motion === 'prowl' ? 0.52 :
    motion === 'sleep' ? 0.92 : motion === 'dodge' ? pulse*0.72 : 0;
  const pelvis = b.pelvis, chest = b.chest.rotation;
  pelvis.rotation.y = -0.14*stride;
  pelvis.position.y -= avatar.bodyProfile.legLength*0.88*(1-Math.cos(0.95*crouch));
  chest.y = 0.24*stride + aimYaw*0.18;
  chest.x = 0.18*crouch + (running ? 0.16 : 0.014*sin(t*3));
  b.spine.rotation.x = 0.17*crouch;
  b.head.rotation.set(-0.55*aimPitch-0.15*crouch,0.5*aimYaw,0);
  b.neck.rotation.set(-0.35*aimPitch,0.32*aimYaw,0);

  for (const side of sides) {
    const s = side === 'L' ? -1 : 1;
    const arm = b['upperArm.'+side].rotation, elbow = b['forearm.'+side].rotation;
    const thigh = b['thigh.'+side].rotation, knee = b['shin.'+side].rotation;
    thigh.x = s*stride-0.95*crouch;
    knee.x = 1.9*crouch + (walking ? Math.max(0,-s*Math.cos(beat))*0.62 : 0);
    b['foot.'+side].rotation.x = -thigh.x-knee.x;
    arm.x = -s*stride-0.12-0.5*crouch;
    arm.z = s*0.11;
    elbow.x = running ? -0.92 : -0.22;
    // Cant the palm so a +Y handle clears the inside of the forearm.
    b['hand.'+side].rotation.x = 1.15;
    switch (motion) {
      case 'raise_arms': arm.x = -2.78; arm.z = s*0.26; break;
      case 'swim': arm.x = -1.4+s*sin(beat)*1.3; thigh.x = s*0.4*sin(beat); break;
      case 'guard': case 'parry':
        arm.x = -0.77-0.64*(motion === 'parry' ? pulse : 0);
        arm.y = -s*0.44; elbow.x = -1.18; break;
      case 'slash_r': case 'slash_l': case 'sweep': case 'slam':
        if ((motion === 'slash_l') === (side === 'L') || motion === 'slam') {
          arm.x -= (motion === 'slam' ? 2.5 : 1.68)*load+1.06*strike;
          arm.y = s*(0.83*load-0.66*strike);
          elbow.x -= load;
          pelvis.rotation.y = s*(0.36*load-0.57*strike)*(motion === 'sweep' ? 1.8 : 1);
        }
        break;
      case 'cast': case 'push':
        arm.x -= (motion === 'cast' ? 1.98 : 0.43)*load+1.42*strike;
        arm.z += s*0.42*load; elbow.x -= 0.96*load; break;
      case 'jab': case 'lunge': case 'leap':
        if (s > 0) { arm.x += 0.4*load-1.41*strike; elbow.x -= 0.6*load; }
        thigh.x += 0.43*s*strike;
        break;
      case 'stomp': if (s > 0) { thigh.x -= 1.23*load; knee.x += load; } break;
    }
  }
  switch (motion) {
    case 'turn': pelvis.rotation.y = aimYaw || 1.24*sin(2*t); break;
    case 'dodge': pelvis.position.x += 0.36*pulse; pelvis.rotation.z = -0.48*pulse; break;
    case 'stagger': pelvis.rotation.z = 0.55*sin(10*t)*Math.exp(-2*t); break;
    case 'hit_flinch': pelvis.rotation.x = -0.42*sin(PI*clamp(t/0.42,0,1)); break;
    case 'death': pelvis.rotation.z = 1.51*smoothstep(t,0,0.86); pelvis.position.y *= 1-0.72*smoothstep(t,0,0.86); break;
    case 'sleep': b.neck.rotation.x += 0.32; break;
    case 'lunge': pelvis.position.z += 0.38*strike-0.12*load; break;
    case 'leap': pelvis.position.y += 0.28*strike; break;
  }
  for (const [id,node] of b) {
    if (id === 'root') continue;
    commitJoint({rotation:node.rotation,position:node.position,pivotLocal:bindPose[id].position,
      main:id === 'pelvis',limits:limitFor(id)});
  }
  for (const side of sides)
    b['shoulder.'+side].quaternion.slerpQuaternions(identity,b['upperArm.'+side].quaternion,0.45);
  root.userData.clip = clip;
  root.userData.elapsedMs = elapsedMs;
  root.userData.speed = pace;
  root.updateWorldMatrix(true,true);
  root.dispatchEvent({type:'avatar-pose'});
}
