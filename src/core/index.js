/**
 * @file src/core/index.js
 * Public barrel for the Core Service Spine (CommandBus, EventBus, ResourceScope).
 */

export { EventBus, createEventBus } from './EventBus.js';
export { CommandBus, createCommandBus } from './CommandBus.js';
export { ResourceScope, createResourceScope } from './ResourceScope.js';
