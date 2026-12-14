/**
 * @file src/extensions/commerce/index.js
 * Public ESM barrel for WP-05-05 Commerce, Leasable Premises, Shopkeeping & Royal Auction extension.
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
