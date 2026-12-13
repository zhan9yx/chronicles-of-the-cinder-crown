/**
 * @file src/domain/inventory/index.js
 * Public ESM barrel for the authoritative inventory and equipment domain services.
 */

export {
  InventoryService,
  createInventoryService,
  DEFAULT_MAX_SLOTS,
  DEFAULT_MAX_STACK_SIZE,
  INVENTORY_ERROR_CODES,
  normalizeIncomingItemSpec,
  toItemAmounts,
} from './InventoryService.js';

export {
  EquipmentService,
  createEquipmentService,
  COMBAT_EQUIPMENT_SLOTS,
  FASHION_SLOTS,
  ALL_EQUIPMENT_SLOTS,
} from './EquipmentService.js';
