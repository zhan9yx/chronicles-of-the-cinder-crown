/**
 * @file src/controllers/index.js
 * Public barrel for WP-02-02 Movement, Orbit Camera, and Approach-Then-Interact controllers.
 */

export {
  DEG_TO_RAD,
  RAD_TO_DEG,
  CAMERA_PROFILE_NAMES,
  CAMERA_PROFILES,
  clampScalar,
  normalizeAngleRad,
  shortestAngleDelta,
  dampScalar,
  normalizeWheelDelta,
  createCameraProfile,
  computeHorizontalBasisFromYaw,
  computeCameraHorizontalBasis,
  CameraOrbitController,
  createCameraOrbitController,
} from './CameraOrbitController.js';

export {
  MOVEMENT_MODES,
  DEFAULT_MOVEMENT_CONFIG,
  trimWaypointsToBudget,
  DefaultPhysicsMotorAdapter,
  createDefaultPhysicsMotor,
  PlayerMovementController,
  createPlayerMovementController,
} from './PlayerMovementController.js';

export {
  INTERACTION_PHASES,
  DEFAULT_INTERACTION_RADII,
  ApproachInteractController,
  createApproachInteractController,
} from './ApproachInteractController.js';
