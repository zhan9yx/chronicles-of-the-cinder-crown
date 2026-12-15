import { PerspectiveCamera, Vector3 } from 'three';
import { clampScalar, dampScalar, DEG_TO_RAD } from './CameraOrbitController.js';
import {
  computeCameraSphereRadius, DEFAULT_CAMERA_BACKOFF_M, DEFAULT_RECOVERY_TAU_SEC
} from '../physics/CameraCollision.js';

const HEAD = 1;
const HANDS = 2;
const vec = ({ x, y, z }) => ({ x, y, z });

function project(camera, near, fov) {
  if (Math.abs(camera.near - near) > 1e-4 || Math.abs(camera.fov - fov) > 1e-3) {
    camera.near = near;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

// The orbit supplies angular motion and owns its profile stack. Only the rig
// writes the final pose. sweep(from, to, radiusM) returns a sphere hit or null.
export class PerspectiveRigController {
  constructor({ orbit, camera, view, sweep, raycast }) {
    Object.assign(this, { orbit, camera, view, sweep, raycast });
    const state = orbit.getState?.() ?? orbit;
    this.idealDistance = state.desiredDistance ?? state.idealDistance ?? state.distance ?? 3.8;
    this.thirdDistance = this.idealDistance > 0.95 ? this.idealDistance : 3.8;
    this.first = this.idealDistance < 0.65;
    this.arm = this.thirdDistance;
    this.progress = 0;
    this.eyeY = null;
    this.restHeight = null;
    this.stack = [];
    this.initial = { mask: camera.layers.mask, near: camera.near, fov: camera.fov };
    this.hands = new PerspectiveCamera(74, camera.aspect, 0.02, 4);
    this.hands.layers.set(HANDS);
    this.showHands = false;
    this.disposed = false;
    this._visibility(false);
  }

  toggle() {
    if (this.stack.length) return;
    this.first = !this.first;
    this.idealDistance = this.first ? 0 : this.thirdDistance;
  }

  setIdealDistance(m) {
    if (!Number.isFinite(m) || m < 0) throw new RangeError('Invalid ideal distance');
    if (this.stack.length) return;
    this.idealDistance = m;
    if (m < 0.65) this.first = true;
    if (m > 0.95) this.first = false;
    if (!this.first) this.thirdDistance = m;
  }

  push(profile) {
    const name = typeof profile === 'string' ? profile : profile.name;
    const snapshot = {
      name, first: this.first, progress: this.progress, idealDistance: this.idealDistance,
      thirdDistance: this.thirdDistance, arm: this.arm, lock: this.orbit.lockTargetId
    };
    this.orbit.pushProfile(name, typeof profile === 'string' ? null : profile, { applyDefaults: true });
    this.stack.push(snapshot);
    this.progress = 0;
    this.first = false;
    this._visibility(false);
  }

  pop() {
    if (!this.stack.length) return;
    const { name, lock, ...state } = this.stack.pop();
    this.orbit.popProfile({ immediate: true });
    if (lock !== undefined) this.orbit.lockTargetId = lock;
    Object.assign(this, state);
    this._visibility(this.progress >= 0.5);
  }

  _visibility(first) {
    const { layers } = this.camera;
    layers.enable(0);
    layers.disable(HANDS);
    if (first) layers.disable(HEAD);
    else layers.enable(HEAD);
    if (this.showHands !== first) {
      this.showHands = first;
      this.view.setFirstPerson(first);
    }
  }

  _orbitState(dt) {
    // A bound CameraOrbitController otherwise rewrites projection twice per frame.
    const bound = this.orbit.camera === this.camera;
    if (bound) this.orbit.camera = null;
    try {
      this.orbit.update?.(dt);
      return this.orbit.getState?.() ?? this.orbit;
    } finally {
      if (bound) this.orbit.camera = this.camera;
    }
  }

  _eye(orbit, dt) {
    const anchor = this.view.eyeWorld();
    // Keep stride motion relative to the moving follow target. A stance change
    // beyond the small bob band gets a new resting height and still damps in.
    const base = orbit.target?.y ?? 0;
    const height = anchor.y - base;
    if (this.restHeight === null || Math.abs(height - this.restHeight) > 0.09) this.restHeight = height;
    const bob = clampScalar(height - this.restHeight, -0.015, 0.015);
    this.eyeY = dampScalar(this.eyeY ?? anchor.y, base + this.restHeight + bob, 0.06, dt);
    return new Vector3(anchor.x, this.eyeY, anchor.z);
  }

  update(dtSec) {
    if (this.disposed || !Number.isFinite(dtSec) || dtSec < 0) throw new RangeError('Invalid rig update');
    const { camera } = this;
    const orbit = this._orbitState(dtSec);
    const profile = this.stack.at(-1);
    this.progress = clampScalar(this.progress + (this.first ? 1 : -1) * dtSec / 0.22, 0, 1);
    const u = this.progress;
    const blend = u * u * (3 - 2 * u);
    const near = 0.15 - 0.11 * blend;
    const fov = profile ? orbit.fov ?? 60 : 60 + 14 * blend;
    project(camera, near, fov);
    this._visibility(u >= 0.5);

    const eye = this._eye(orbit, dtSec);
    const yaw = orbit.yaw ?? 0, pitch = orbit.pitch ?? 0;
    const back = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const pivot = profile ? new Vector3().copy(orbit.target) :
      eye.clone().addScaledVector(new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), 0.35);
    const distance = profile ? orbit.distance : this.thirdDistance;
    const desired = pivot.clone().addScaledVector(back, distance);
    const radius = computeCameraSphereRadius(near, fov * DEG_TO_RAD, camera.aspect);
    const hit = this.sweep(vec(pivot), vec(desired), radius);
    const safe = hit?.safeDistance ?? (hit && hit.hit !== false
      ? Math.max(0, (hit.distance ?? hit.toi * distance) - DEFAULT_CAMERA_BACKOFF_M) : distance);
    const limit = Math.min(distance, safe);
    this.arm = profile || limit <= this.arm ? limit : dampScalar(this.arm, limit, DEFAULT_RECOVERY_TAU_SEC, dtSec);
    camera.position.copy(pivot).addScaledVector(back, this.arm).lerp(eye, blend);
    camera.lookAt(camera.position.clone().sub(back));
    camera.updateMatrixWorld();
    const mode = profile?.name ?? (u === 1 ? 'FIRST_PERSON' : u === 0
      ? (this.orbit.lockTargetId ? 'THIRD_PERSON_LOCKON' : 'THIRD_PERSON_FREE')
      : this.first ? 'TRANSITION_3P_TO_1P' : 'TRANSITION_1P_TO_3P');
    return { mode, blend, near: camera.near, fov: camera.fov, eye: vec(eye) };
  }

  aim(rangeM) {
    if (!Number.isFinite(rangeM) || rangeM <= 0) throw new RangeError('Invalid aim range');
    const origin = this.camera.getWorldPosition(new Vector3());
    const direction = this.camera.getWorldDirection(new Vector3());
    const sight = this.raycast(vec(origin), vec(direction), rangeM);
    const point = origin.clone().addScaledVector(direction, rangeM);
    if (sight && sight.hit !== false) {
      if (sight.point) point.copy(sight.point);
      else point.copy(origin).addScaledVector(direction, sight.distance);
    }
    const grip = new Vector3().copy(this.view.gripWorld());
    const delta = point.clone().sub(grip);
    const length = delta.length();
    const obstruction = this.raycast(vec(grip), vec(delta.normalize()), length);
    if (obstruction && obstruction.hit !== false) {
      const distance = obstruction.distance ?? grip.distanceTo(obstruction.point);
      if (distance < length - 1e-5) {
        point.copy(grip).addScaledVector(delta, distance);
        return { point: vec(point), blocked: true };
      }
    }
    // A host that distinguishes a target from opaque cover can mark its hit
    // blocked:false. A plain spatial hit conservatively stops the shot.
    const blocked = sight && sight.hit !== false && (sight.blocked ?? origin.distanceTo(point) < rangeM);
    return { point: vec(point), blocked: Boolean(blocked) };
  }

  renderViewmodel(renderer) {
    if (this.disposed || !this.showHands) return;
    const { hands, camera } = this;
    hands.aspect = camera.aspect;
    hands.fov = camera.fov;
    hands.updateProjectionMatrix();
    const model = this.view.viewmodel;
    const { autoClear } = renderer;
    const masks = [];
    try {
      model.traverse(node => {
        masks.push([node, node.layers.mask]);
        node.layers.set(HANDS);
      });
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(model, hands);
    } finally {
      renderer.autoClear = autoClear;
      for (const [node, mask] of masks) node.layers.mask = mask;
    }
  }

  suspend() {
    this.progress = 0;
    this.eyeY = null;
    this._visibility(false);
    this.camera.layers.mask = this.initial.mask;
    project(this.camera, this.initial.near, this.initial.fov);
  }

  dispose() {
    if (this.disposed) return;
    while (this.stack.length) this.pop();
    this._visibility(false);
    this.camera.layers.mask = this.initial.mask;
    project(this.camera, this.initial.near, this.initial.fov);
    this.disposed = true;
  }
}
