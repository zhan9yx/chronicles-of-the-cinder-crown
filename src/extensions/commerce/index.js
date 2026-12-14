/**
 * @file src/extensions/commerce/index.js
 * Public ESM barrel for WP-05-05 Commerce, Leasable Premises, Shopkeeping, Royal Auction,
 * and W8-B6-06 Territory Branch Blueprint & Deed Delegation extension.
 */

export {
  PremisesLeaseAndShopService,
  createPremisesLeaseAndShopService,
  getPremisesShelfActorId,
} from './PremisesLeaseAndShopService.js';

export {
  CommerceAndPremisesFeature,
  createCommerceAndPremisesFeature,
  COMMERCE_FEATURE_ID,
  COMMERCE_FEATURE_TIER,
  COMMERCE_FEATURE_DEPENDENCIES,
} from './CommerceAndPremisesFeature.js';

export {
  TerritoryBranchDeedBridge,
  createTerritoryBranchDeedBridge,
} from './TerritoryBranchDeedBridge.js';
