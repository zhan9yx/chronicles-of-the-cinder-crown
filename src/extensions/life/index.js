/**
 * @file src/extensions/life/index.js
 * Public barrel exports for the V19 Authoritative Life Gameplay Loop extension (`WP-05-03`).
 */

export {
  DiningSessionCoordinator,
  createDiningSessionCoordinator,
} from './DiningSessionCoordinator.js';

export {
  LIFE_GAMEPLAY_FEATURE_ID,
  LIFE_GAMEPLAY_FEATURE_DEPENDENCIES,
  LifeGameplayFeature,
  createLifeGameplayFeature,
  createFeature,
} from './LifeGameplayFeature.js';

export { LifeGameplayFeature as default } from './LifeGameplayFeature.js';
