/**
 * @file src/controllers/index.js
 * Public barrel for WP-02-02 & W6-A3 Movement, Orbit Camera, Approach-Then-Interact,
 * Unified InteractionResolver, and PC 5-State Coordinator controllers.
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
  MOVEMENT_INTENT_SOURCES,
  DEFAULT_MOVEMENT_CONFIG,
  trimWaypointsToBudget,
  DefaultPhysicsMotorAdapter,
  createDefaultPhysicsMotor,
  KinematicCapsulePhysicsMotorAdapter,
  createKinematicCapsulePhysicsMotor,
  PlayerMovementController,
  createPlayerMovementController,
} from './PlayerMovementController.js';

export {
  INTERACTION_PHASES,
  DEFAULT_INTERACTION_RADII,
  ApproachInteractController,
  createApproachInteractController,
} from './ApproachInteractController.js';

export {
  INTERACTION_TARGET_TIERS,
  DEFAULT_INTERACTION_VERBS,
  isWaterOrResourceCandidate,
  computeFocusScore,
  InteractionResolver,
  createInteractionResolver,
} from './InteractionResolver.js';

export {
  PcFiveStateController,
  createPcFiveStateController,
} from './PcFiveStateController.js';
