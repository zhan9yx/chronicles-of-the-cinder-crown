/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_pennant_guild_exchange.js
 * Unified Single Gold Version delegator for `c9_blp_pennant_guild_exchange`.
 * Delegates all 0.0625m geometry, canonical semantic materials, 24-tread walkable interior
 * staircase, 21 unobstructed glazed panes, 6 brass-collared guild pennants, reconciled 7-socket
 * union (`la01 + p4b`), `roomKit`, and 10-field `frontageSpec` to `./la01_pennant_guild_exchange.js`.
 */

import la01Default, {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
} from './la01_pennant_guild_exchange.js';

export {
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
};

export default la01Default;
